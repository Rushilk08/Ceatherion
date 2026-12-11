const { PHASH_THRESHOLDS } = require('../config/constants');
const complaintModel = require('../models/complaintModel');
const incidentModel = require('../models/incidentModel');

/**
 * Compute Hamming distance between two hex-encoded 64-bit pHash strings.
 */
function hammingDistanceHex(hashA, hashB) {
  if (!hashA || !hashB || hashA.length !== hashB.length) return Infinity;
  let distance = 0;
  for (let i = 0; i < hashA.length; i += 1) {
    const xor = parseInt(hashA[i], 16) ^ parseInt(hashB[i], 16);
    if (Number.isNaN(xor)) return Infinity;
    // Count set bits in 4-bit nibble
    distance += ((xor >> 0) & 1) + ((xor >> 1) & 1) + ((xor >> 2) & 1) + ((xor >> 3) & 1);
  }
  return distance;
}

/**
 * Prototype matching rules (from CivicAI spec):
 * 1. Exact SHA-256 -> exact_sha256 (link or flag)
 * 2. pHash (64-bit): 0 = same hash; 1-5 = highly similar; 6-10 = review; >10 = less similar
 * 3. Haversine GPS distance + issue category + time window -> gps_category
 */
async function evaluateDuplicate({ sha256, phash, category, latitude, longitude }) {
  // 1. Exact SHA-256 match
  if (sha256) {
    const exact = await complaintModel.findByExactSha256(sha256);
    if (exact && exact.incident_id) {
      return {
        decision: 'flag_review',
        matchType: 'exact_sha256',
        score: 0,
        matchedIncidentId: exact.incident_id,
        matchedIncidentCode: exact.incident_code,
        reason: `Exact SHA-256 match with ${exact.complaint_code}`,
      };
    }
  }

  // 2. Perceptual hash (pHash) comparison against recent complaints
  if (phash) {
    const recent = await complaintModel.findRecentPhashes(200);
    let bestMatch = null;
    let bestDistance = Infinity;

    for (const row of recent) {
      const dist = hammingDistanceHex(phash, row.image_phash);
      if (dist < bestDistance) {
        bestDistance = dist;
        bestMatch = row;
      }
    }

    if (bestMatch && bestMatch.incident_id) {
      if (bestDistance <= PHASH_THRESHOLDS.HIGHLY_SIMILAR_MAX) {
        return {
          decision: 'link_duplicate',
          matchType: 'phash_similar',
          score: bestDistance,
          matchedIncidentId: bestMatch.incident_id,
          matchedIncidentCode: bestMatch.incident_code,
          reason: `pHash distance ${bestDistance} (<= ${PHASH_THRESHOLDS.HIGHLY_SIMILAR_MAX}) with ${bestMatch.complaint_code}`,
        };
      }
      if (bestDistance <= PHASH_THRESHOLDS.REVIEW_MAX) {
        return {
          decision: 'flag_review',
          matchType: 'phash_review',
          score: bestDistance,
          matchedIncidentId: bestMatch.incident_id,
          matchedIncidentCode: bestMatch.incident_code,
          reason: `pHash distance ${bestDistance} (${PHASH_THRESHOLDS.HIGHLY_SIMILAR_MAX + 1}-${PHASH_THRESHOLDS.REVIEW_MAX}) requires officer review`,
        };
      }
    }
  }

  // 3. Haversine GPS + category + time window matching
  const nearby = await incidentModel.findNearbyIncidents({
    latitude,
    longitude,
    category,
  });

  if (nearby.length > 0) {
    const closest = nearby[0];
    return {
      decision: 'link_duplicate',
      matchType: 'gps_category',
      score: Math.round(closest.distance_meters),
      matchedIncidentId: closest.id,
      matchedIncidentCode: closest.incident_code,
      reason: `Nearby ${category} incident ${closest.incident_code} within ${Math.round(closest.distance_meters)}m`,
    };
  }

  return {
    decision: 'create_new',
    matchType: 'none',
    score: null,
    matchedIncidentId: null,
    matchedIncidentCode: null,
    reason: 'No matching duplicate incident found',
  };
}

module.exports = {
  hammingDistanceHex,
  evaluateDuplicate,
};
