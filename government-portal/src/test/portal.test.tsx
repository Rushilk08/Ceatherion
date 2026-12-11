import React from 'react';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { PortalProvider } from '../context/PortalContext';
import { LanguageProvider } from '../context/LanguageContext';
import { AppRoutes } from '../App';
import { getOverdueBucket, getOverdueDays, isComplaintOverdue } from '../utils/complaintUtils';
import { MOCK_COMPLAINTS, DEMO_PHOTOS } from '../data/mockMysuruData';

// Mock apiClient transport so offline fallback activates immediately in jsdom tests
vi.mock('../services/apiClient', () => ({
  API_BASE_URL: 'http://localhost:5000/api',
  TOKEN_STORAGE_KEY: 'civicpulse_auth_token',
  default: {
    get: vi.fn().mockRejectedValue(new Error('Offline test mode')),
    post: vi.fn().mockRejectedValue(new Error('Offline test mode')),
    put: vi.fn().mockRejectedValue(new Error('Offline test mode')),
  },
}));

// Mock ComplaintMap so Leaflet canvas doesn't require real browser layout metrics in jsdom
vi.mock('../components/maps/ComplaintMap', () => ({
  ComplaintMap: ({ complaints }: { complaints: Array<{ id: string }> }) => (
    <div data-testid="mock-complaint-map">
      Mysuru OpenStreetMap ({complaints.length} markers)
    </div>
  ),
}));

function renderPortalAt(initialPath: string, loggedInOfficer = false) {
  localStorage.clear();
  if (loggedInOfficer) {
    localStorage.setItem(
      'civicpulse_auth_user',
      JSON.stringify({
        id: 'USR-OFF-01',
        name: 'Rajeshwari Kulkarni',
        email: 'rajeshwari.k@mysuru.gov.in',
        role: 'officer',
        roleLabel: 'Government Officer',
        departmentId: 'DEPT-PWD',
        departmentName: 'Public Works & Roads',
        designation: 'Assistant Executive Engineer',
        badgeNumber: 'MCC-PWD-204',
        jurisdiction: 'Mysuru Central & Ward 14–22',
        phone: '+91 821 241 8810',
        isActive: true,
      })
    );
  }

  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <LanguageProvider>
        <AuthProvider>
          <PortalProvider>
            <AppRoutes />
          </PortalProvider>
        </AuthProvider>
      </LanguageProvider>
    </MemoryRouter>
  );
}

describe('CivicPulse Member 4 — Government Officer Portal Test Suite', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('1. Login shows ONLY Government Officer option (no Senior Authority or Admin options)', async () => {
    const user = userEvent.setup();
    renderPortalAt('/login');

    expect(screen.getByText(/Government Officer Sign In/i)).toBeInTheDocument();
    expect(screen.queryByText(/Senior Authority/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/System Administrator/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Sign In to Officer Portal/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/Assigned Complaints/i).length).toBeGreaterThan(0);
    });
  });

  it('2. Sidebar omits Officer Assignment, Analytics, and Notifications, and keeps Settings', async () => {
    renderPortalAt('/dashboard', true);

    await waitFor(() => {
      expect(screen.getByText(/Simulated Demonstration Mode/i)).toBeInTheDocument();
    });

    const sidebar = screen.getByLabelText('Primary Sidebar Navigation');
    expect(within(sidebar).queryByText('Officer Assignment')).not.toBeInTheDocument();
    expect(within(sidebar).queryByText('Analytics')).not.toBeInTheDocument();
    expect(within(sidebar).queryByText('Notifications')).not.toBeInTheDocument();
    expect(within(sidebar).getByText('Settings')).toBeInTheDocument();

    expect(screen.getByLabelText('Notifications')).toBeInTheDocument();
  });

  it('3. Displays Mysuru complaints, restricts AI Priority to High & Low only, and filters cleanly', async () => {
    const user = userEvent.setup();
    renderPortalAt('/complaints', true);

    await waitFor(() => {
      expect(screen.getAllByText('CIV-1001').length).toBeGreaterThan(0);
    });

    const prioritySelect = screen.getByLabelText(/Filter by AI priority/i);
    expect(within(prioritySelect).queryByText(/Critical/i)).not.toBeInTheDocument();
    expect(within(prioritySelect).queryByText(/Medium/i)).not.toBeInTheDocument();
    expect(within(prioritySelect).getByText(/High/i)).toBeInTheDocument();
    expect(within(prioritySelect).getByText(/Low/i)).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search by Complaint ID/i);
    await user.type(searchInput, 'Vijayanagar');
    expect(screen.getAllByText('CIV-1018').length).toBeGreaterThan(0);
    expect(screen.queryByText('CIV-1001')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.click(screen.getByRole('button', { name: 'Resolved' }));
    expect(screen.getAllByText('CIV-1001').length).toBeGreaterThan(0);
    expect(screen.queryByText('CIV-1025')).not.toBeInTheDocument();
  });

  it('4. Updates complaint status from Complaint Detail view without Officer Assignment link', async () => {
    const user = userEvent.setup();
    renderPortalAt('/complaints/CIV-1025', true);

    await waitFor(() => {
      expect(screen.getByText('CIV-1025')).toBeInTheDocument();
    });
    expect(screen.queryByText(/Assign \/ Reassign Officer/i)).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Permit Status Transition/i), 'In Progress');
    await user.type(screen.getByLabelText(/Officer Progress Note/i), 'Field crew dispatched.');
    await user.click(screen.getByRole('button', { name: /Save Status Update/i }));

    await waitFor(() => {
      expect(screen.getByText(/In Progress — Save Status Update/i)).toBeInTheDocument();
    });
  });

  it('5. Resolution Evidence removes Senior Authority review and supports image upload', async () => {
    const user = userEvent.setup();
    renderPortalAt('/resolution-evidence?complaintId=CIV-1025', true);

    await waitFor(() => {
      expect(screen.getByText(/Submit Field Resolution Evidence/i)).toBeInTheDocument();
    });

    expect(screen.queryByText(/Senior Authority Evidence Review/i)).not.toBeInTheDocument();

    const file = new File(['mock-image-bytes'], 'repair-after.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText(/Upload After Photo/i), file);
    await user.type(
      screen.getByLabelText(/Resolution Description/i),
      'Excavated loose sub-base, compacted WMM layer, and laid hot-mix patch.'
    );
    await user.click(
      screen.getByRole('button', { name: /Save Resolution Evidence & Update Status/i })
    );

    await waitFor(() => {
      expect(screen.getByText(/CIV-1025 -> Pending Verification/i)).toBeInTheDocument();
    });
  });

  it('6. Recurring Issues shows only repeated problems, valid SVG images, omits removed statuses, and supports Completed', async () => {
    const user = userEvent.setup();
    renderPortalAt('/recurring-issues', true);

    await waitFor(() => {
      expect(screen.getByText('ISS-2026-001')).toBeInTheDocument();
    });

    // Verify simulated SVG photos properly escape '&' so images never break
    const decodedBeforeSvg = decodeURIComponent(DEMO_PHOTOS.potholeBefore);
    expect(decodedBeforeSvg).toContain('&amp;');
    expect(decodedBeforeSvg).not.toMatch(/&(?!amp;|lt;|gt;|quot;)/);

    expect(screen.queryByText(/Corrective Action Assigned/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Escalated to Authority/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Escalate/i })).not.toBeInTheDocument();

    const card = screen.getByText('ISS-2026-001').closest('article')!;
    await user.click(within(card).getByRole('button', { name: /Take Action/i }));
    await user.type(
      within(card).getByLabelText(/Record Action for/i),
      'Rebuilt base course and sealed adjacent drain.'
    );
    await user.click(within(card).getByRole('button', { name: /Save Action/i }));

    const markCompletedBtn = await within(card).findByRole('button', { name: /Mark Completed/i });
    await user.click(markCompletedBtn);

    await waitFor(() => {
      expect(within(card).getByText('Completed')).toBeInTheDocument();
    });
  });

  it('7. Overdue detection works across dynamic deadline buckets', async () => {
    const resolved = MOCK_COMPLAINTS.find((c) => c.id === 'CIV-1001')!;
    const hebbal = MOCK_COMPLAINTS.find((c) => c.id === 'CIV-1021')!;
    expect(isComplaintOverdue(resolved)).toBe(false);
    expect(isComplaintOverdue(hebbal)).toBe(true);
    expect(getOverdueBucket(getOverdueDays(hebbal))).toBe('7+');

    const user = userEvent.setup();
    renderPortalAt('/overdue-complaints', true);

    await waitFor(() => {
      expect(screen.getByText(/Overdue SLA Monitoring/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Overdue > 7 Days/i }));
    expect(screen.getAllByText('CIV-1021').length).toBeGreaterThan(0);
  });

  it('8. Settings houses Profile (with Profile Picture + full profile details editing) and Analytics tabs', async () => {
    const user = userEvent.setup();
    renderPortalAt('/settings', true);

    await waitFor(() => {
      expect(screen.getByText(/Portal Settings/i)).toBeInTheDocument();
    });

    const avatarFile = new File(['avatar-bytes'], 'officer.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText(/Add Profile Picture/i), avatarFile);

    await waitFor(() => {
      expect(screen.getByText(/Change Photo — Save/i)).toBeInTheDocument();
    });

    // Edit Name, Email, Badge ID, and verify Department field is removed from Profile
    expect(screen.queryByLabelText(/Department/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Edit Details/i }));
    expect(screen.queryByLabelText(/Department/i)).not.toBeInTheDocument();
    const nameInput = screen.getByLabelText(/Full Name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Kiran Gowda');

    const badgeInput = screen.getByLabelText(/Badge \/ Employee ID/i);
    await user.clear(badgeInput);
    await user.type(badgeInput, 'MCC-PWD-999');

    const emailInput = screen.getByLabelText(/Official Email/i);
    await user.clear(emailInput);
    await user.type(emailInput, 'kiran.g@mysuru.gov.in');

    await user.click(screen.getByRole('button', { name: /Save Profile Details/i }));
    await waitFor(() => {
      expect(screen.getByText(/Officer profile details updated successfully/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText('Kiran Gowda').length).toBeGreaterThan(0);
    expect(screen.getByText('MCC-PWD-999')).toBeInTheDocument();
    expect(screen.getByText('kiran.g@mysuru.gov.in')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Analytics/i }));
    await waitFor(() => {
      expect(screen.getByText(/Monthly Complaint & Overdue Trends/i)).toBeInTheDocument();
    });
    expect(screen.getByTestId('mock-complaint-map')).toBeInTheDocument();
  });

  it('9. Translates full page content across English, Hindi, and Kannada on multiple pages', async () => {
    const user = userEvent.setup();
    renderPortalAt('/complaints', true);

    await waitFor(() => {
      expect(screen.getByText('All Municipal Complaints')).toBeInTheDocument();
    });

    const langSelect = screen.getByLabelText('Select portal language');

    // Switch to Hindi and verify Complaints page + Status badges + Sidebar translate
    await user.selectOptions(langSelect, 'hi');
    expect(screen.getByText('सभी नगर निगम शिकायतें')).toBeInTheDocument();
    expect(screen.getAllByText('शिकायत आईडी').length).toBeGreaterThan(0);
    expect(screen.getAllByText('समाधानित').length).toBeGreaterThan(0);

    // Navigate to Recurring Issues in Hindi and verify full page translates
    await user.click(screen.getByRole('link', { name: /दोहराई गई समस्याएँ/i }));
    await waitFor(() => {
      expect(screen.getByText(/बार-बार दर्ज की गई समस्याएँ/i)).toBeInTheDocument();
    });

    // Switch to Kannada and verify Recurring Issues & full complaint data translate
    await user.selectOptions(langSelect, 'kn');
    expect(screen.getByText(/ಪದೇ ಪದೇ ದಾಖಲಾದ ಸಮಸ್ಯೆಗಳು/i)).toBeInTheDocument();
    expect(screen.getByText('ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆಗಳು', { selector: 'h1' })).toBeInTheDocument();
    expect(screen.getAllByText(/ಲೋಕೋಪಯೋಗಿ ಮತ್ತು ರಸ್ತೆ ಇಲಾಖೆ/i).length).toBeGreaterThan(0);
  });

  it('10. Renders responsive mobile navigation toggle', async () => {
    const user = userEvent.setup();
    renderPortalAt('/dashboard', true);

    await waitFor(() => {
      expect(screen.getByLabelText('Open navigation menu')).toBeInTheDocument();
    });

    await user.click(screen.getByLabelText('Open navigation menu'));
    expect(screen.getByLabelText('Close sidebar')).toBeInTheDocument();
  });
});
