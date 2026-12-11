import { AppLanguage, ComplaintStatus } from '../types/civic';

export interface TranslationStrings {
  nav: {
    home: string;
    complaints: string;
    notifications: string;
    profile: string;
  };
  status: Record<ComplaintStatus, string> & { all: string };
  home: {
    hello: string;
    welcomeBack: string;
    civicImpact: string;
    reportsSuffix: string;
    helpingCommunity: string;
    resolved: string;
    pending: string;
    report: string;
    myIssues: string;
    nearby: string;
    history: string;
    recentComplaints: string;
    seeAll: string;
  };
  grievance: {
    title: string;
    stepCapture: string;
    captureTitle: string;
    captureSub: string;
    openCamera: string;
    analyzingPhoto: string;
    imageAnalysisFailed: string;
    categoryLabel: string;
    describeLabel: string;
    describePlaceholder: string;
    detectingLocation: string;
    refresh: string;
    retry: string;
    runAnalysis: string;
  };
  ai: {
    title: string;
    triageComplete: string;
    suggestedDept: string;
    reportLocation: string;
    duplicatePassed: string;
    duplicateFound: string;
    completenessTitle: string;
    routingReady: string;
    confirmSubmit: string;
    editCategory: string;
  };
  complaints: {
    title: string;
    resolved: string;
    active: string;
    successfullyClosed: string;
    inQueue: string;
    trackTimeline: string;
    viewDetails: string;
    rateResolution: string;
    searchPlaceholder: string;
  };
  notifications: {
    title: string;
    markAllRead: string;
    all: string;
    complaintUpdates: string;
    officialAlerts: string;
    allCaughtUp: string;
  };
  profile: {
    title: string;
    editProfile: string;
    citizenId: string;
    personalInfo: string;
    savedAddresses: string;
    languagePreferences: string;
    accessibilitySettings: string;
    privacySecurity: string;
    helpSupport: string;
    signOut: string;
    languageSubtitle: string;
    selected: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  English: {
    nav: {
      home: 'Home',
      complaints: 'Complaints',
      notifications: 'Notifications',
      profile: 'Profile',
    },
    status: {
      all: 'All',
      Submitted: 'Submitted',
      'Under Review': 'Under Review',
      'In Progress': 'In Progress',
      Resolved: 'Resolved',
      Rejected: 'Rejected',
    },
    home: {
      hello: 'Hello',
      welcomeBack: 'Welcome Back',
      civicImpact: 'YOUR CIVIC IMPACT',
      reportsSuffix: 'Reports',
      helpingCommunity: 'Helping improve your community',
      resolved: 'Resolved',
      pending: 'Pending',
      report: 'Report',
      myIssues: 'My Issues',
      nearby: 'Nearby',
      history: 'History',
      recentComplaints: 'Recent Complaints',
      seeAll: 'See All >',
    },
    grievance: {
      title: 'Submit Grievance',
      stepCapture: 'Capture & Describe',
      captureTitle: 'Capture Issue Photo',
      captureSub:
        'CivicAI automatically suggests category, routing department, and checks completeness.',
      openCamera: 'Open Camera',
      analyzingPhoto: 'Analyzing photo and drafting a complaint...',
      imageAnalysisFailed: 'Unable to analyze this photo. Please describe the issue manually.',
      categoryLabel: 'Grievance Category',
      describeLabel: 'Describe the Problem',
      describePlaceholder:
        'e.g. Deep pothole near Main Street bus stop causing traffic slowdown.',
      detectingLocation: 'Detecting current location...',
      refresh: 'Refresh',
      retry: 'Retry',
      runAnalysis: 'Run AI Analysis & Review',
    },
    ai: {
      title: 'AI Complaint Analysis',
      triageComplete: 'CIVICAI TRIAGE COMPLETE',
      suggestedDept: 'Suggested Dept',
      reportLocation: 'Report Location',
      duplicatePassed: 'Duplicate Check Passed',
      duplicateFound: 'Similar Active Report Detected',
      completenessTitle: 'Completeness & Detail Checks',
      routingReady: 'Intelligent Routing Ready',
      confirmSubmit: 'Confirm & Submit Grievance',
      editCategory: 'Edit Category Manually',
    },
    complaints: {
      title: 'My Complaints',
      resolved: 'Resolved',
      active: 'Active',
      successfullyClosed: 'Successfully closed',
      inQueue: 'In departmental queue',
      trackTimeline: 'Track Timeline',
      viewDetails: 'View Details',
      rateResolution: 'Rate Resolution',
      searchPlaceholder: 'Search #CIV ID, street, or category...',
    },
    notifications: {
      title: 'Notifications',
      markAllRead: 'Mark all read',
      all: 'All',
      complaintUpdates: 'Complaint Updates',
      officialAlerts: 'Official Alerts',
      allCaughtUp: 'All caught up',
    },
    profile: {
      title: 'Profile',
      editProfile: 'Edit Profile',
      citizenId: 'Citizen ID',
      personalInfo: 'Personal Information',
      savedAddresses: 'Saved Addresses',
      languagePreferences: 'Language Preferences',
      accessibilitySettings: 'Accessibility Settings',
      privacySecurity: 'Privacy & Security',
      helpSupport: 'Help, Support & FAQs',
      signOut: 'Sign Out',
      languageSubtitle: 'Select your preferred CivicAI interface language',
      selected: 'Selected',
    },
  },
  Hindi: {
    nav: {
      home: 'होम',
      complaints: 'शिकायतें',
      notifications: 'सूचनाएं',
      profile: 'प्रोफ़ाइल',
    },
    status: {
      all: 'सभी',
      Submitted: 'दर्ज',
      'Under Review': 'समीक्षाधीन',
      'In Progress': 'प्रगति पर',
      Resolved: 'समाधानित',
      Rejected: 'अस्वीकृत',
    },
    home: {
      hello: 'नमस्ते',
      welcomeBack: 'वापसी पर स्वागत है',
      civicImpact: 'आपका नागरिक योगदान',
      reportsSuffix: 'रिपोर्ट्स',
      helpingCommunity: 'अपने क्षेत्र को बेहतर बनाने में मदद',
      resolved: 'समाधानित',
      pending: 'लंबित',
      report: 'रिपोर्ट',
      myIssues: 'मेरी शिकायतें',
      nearby: 'आस-पास',
      history: 'इतिहास',
      recentComplaints: 'हाल की शिकायतें',
      seeAll: 'सभी देखें >',
    },
    grievance: {
      title: 'शिकायत दर्ज करें',
      stepCapture: 'फोटो लें और विवरण लिखें',
      captureTitle: 'समस्या की फोटो लें',
      captureSub:
        'CivicAI श्रेणी, विभाग और विवरण की पूर्णता की जांच करने में मदद करता है।',
      openCamera: 'कैमरा खोलें',
      analyzingPhoto: 'फ़ोटो का विश्लेषण कर शिकायत का विवरण तैयार किया जा रहा है...',
      imageAnalysisFailed: 'फ़ोटो का विश्लेषण नहीं हो सका। कृपया समस्या का विवरण स्वयं लिखें।',
      categoryLabel: 'शिकायत श्रेणी',
      describeLabel: 'समस्या का विवरण लिखें',
      describePlaceholder:
        'उदा. मुख्य सड़क बस स्टॉप के पास गहरा गड्ढा यातायात में बाधा डाल रहा है।',
      detectingLocation: 'वर्तमान स्थान खोजा जा रहा है...',
      refresh: 'रीफ्रेश',
      retry: 'पुनः प्रयास',
      runAnalysis: 'AI विश्लेषण और समीक्षा करें',
    },
    ai: {
      title: 'AI शिकायत विश्लेषण',
      triageComplete: 'CIVICAI विश्लेषण पूर्ण',
      suggestedDept: 'सुझावित विभाग',
      reportLocation: 'शिकायत स्थान',
      duplicatePassed: 'डुप्लीकेट जांच सफल',
      duplicateFound: 'समान सक्रिय रिपोर्ट मिली',
      completenessTitle: 'विवरण पूर्णता जांच',
      routingReady: 'रूटिंग के लिए तैयार',
      confirmSubmit: 'पुष्टि करें और शिकायत भेजें',
      editCategory: 'श्रेणी मैन्युअल बदलें',
    },
    complaints: {
      title: 'मेरी शिकायतें',
      resolved: 'समाधानित',
      active: 'सक्रिय',
      successfullyClosed: 'सफलतापूर्वक बंद',
      inQueue: 'विभागीय कतार में',
      trackTimeline: 'स्थिति ट्रैक करें',
      viewDetails: 'विवरण देखें',
      rateResolution: 'रेटिंग दें',
      searchPlaceholder: '#CIV आईडी, सड़क या श्रेणी खोजें...',
    },
    notifications: {
      title: 'सूचनाएं',
      markAllRead: 'सभी पढ़ा हुआ मानें',
      all: 'सभी',
      complaintUpdates: 'शिकायत अपडेट',
      officialAlerts: 'आधिकारिक अलर्ट',
      allCaughtUp: 'कोई नई सूचना नहीं',
    },
    profile: {
      title: 'प्रोफ़ाइल',
      editProfile: 'प्रोफ़ाइल संपादित करें',
      citizenId: 'नागरिक आईडी',
      personalInfo: 'व्यक्तिगत जानकारी',
      savedAddresses: 'सहेजे गए पते',
      languagePreferences: 'भाषा प्राथमिकताएं',
      accessibilitySettings: 'सुलभता सेटिंग्स',
      privacySecurity: 'गोपनीयता और सुरक्षा',
      helpSupport: 'सहायता और सामान्य प्रश्न',
      signOut: 'साइन आउट',
      languageSubtitle: 'CivicAI ऐप के लिए अपनी पसंदीदा भाषा चुनें',
      selected: 'चयनित',
    },
  },
  Marathi: {
    nav: {
      home: 'मुख्यपृष्ठ',
      complaints: 'तक्रारी',
      notifications: 'सूचना',
      profile: 'प्रोफाइल',
    },
    status: {
      all: 'सर्व',
      Submitted: 'नोंदवलेली',
      'Under Review': 'तपासणीत',
      'In Progress': 'प्रगतीपथावर',
      Resolved: 'सोडवलेली',
      Rejected: 'नाकारलेली',
    },
    home: {
      hello: 'नमस्कार',
      welcomeBack: 'पुन्हा स्वागत आहे',
      civicImpact: 'तुमचे नागरी योगदान',
      reportsSuffix: 'तक्रारी',
      helpingCommunity: 'तुमचा परिसर सुधारण्यास मदत',
      resolved: 'सोडवलेली',
      pending: 'प्रलंबित',
      report: 'तक्रार करा',
      myIssues: 'माझ्या तक्रारी',
      nearby: 'जवळपास',
      history: 'इतिहास',
      recentComplaints: 'अलीकडील तक्रारी',
      seeAll: 'सर्व पहा >',
    },
    grievance: {
      title: 'तक्रार नोंदवा',
      stepCapture: 'फोटो काढा आणि वर्णन लिहा',
      captureTitle: 'समस्येचा फोटो काढा',
      captureSub:
        'CivicAI योग्य विभाग, वर्गवारी आणि माहितीची पूर्णता तपासते.',
      openCamera: 'कॅमेरा उघडा',
      analyzingPhoto: 'फोटोचे विश्लेषण करून तक्रारीचे वर्णन तयार होत आहे...',
      imageAnalysisFailed: 'फोटोचे विश्लेषण करता आले नाही. कृपया समस्येचे वर्णन स्वतः लिहा.',
      categoryLabel: 'तक्रारीचा प्रकार',
      describeLabel: 'समस्येचे वर्णन करा',
      describePlaceholder:
        'उदा. मुख्य रस्त्यावरील बस थांब्याजवळ मोठा खड्डा आहे.',
      detectingLocation: 'सध्याचे स्थान शोधत आहे...',
      refresh: 'रिफ्रेश',
      retry: 'पुन्हा प्रयत्न',
      runAnalysis: 'AI विश्लेषण आणि पडताळणी करा',
    },
    ai: {
      title: 'AI तक्रार विश्लेषण',
      triageComplete: 'CIVICAI विश्लेषण पूर्ण',
      suggestedDept: 'सुचवलेला विभाग',
      reportLocation: 'तक्रारीचे ठिकाण',
      duplicatePassed: 'डुप्लिकेट तपासणी यशस्वी',
      duplicateFound: 'समान सक्रिय तक्रार आढळली',
      completenessTitle: 'माहिती पूर्णता तपासणी',
      routingReady: 'विभाग पाठवणीसाठी सज्ज',
      confirmSubmit: 'खात्री करा आणि तक्रार पाठवा',
      editCategory: 'प्रकार स्वतः बदला',
    },
    complaints: {
      title: 'माझ्या तक्रारी',
      resolved: 'सोडवलेली',
      active: 'सक्रिय',
      successfullyClosed: 'यशस्वीरित्या पूर्ण',
      inQueue: 'विभागीय प्रक्रियेत',
      trackTimeline: 'स्थिती पहा',
      viewDetails: 'तपशील पहा',
      rateResolution: 'रेटिंग द्या',
      searchPlaceholder: '#CIV आयडी, रस्ता किंवा प्रकार शोधा...',
    },
    notifications: {
      title: 'सूचना',
      markAllRead: 'सर्व वाचलेले करा',
      all: 'सर्व',
      complaintUpdates: 'तक्रार अद्यतने',
      officialAlerts: 'अधिकृत सूचना',
      allCaughtUp: 'कोणतीही नवीन सूचना नाही',
    },
    profile: {
      title: 'प्रोफाइल',
      editProfile: 'प्रोफाइल संपादित करा',
      citizenId: 'नागरिक आयडी',
      personalInfo: 'वैयक्तिक माहिती',
      savedAddresses: 'जतन केलेले पत्ते',
      languagePreferences: 'भाषा प्राधान्ये',
      accessibilitySettings: 'सुलभता सेटिंग्ज',
      privacySecurity: 'गोपनीयता आणि सुरक्षा',
      helpSupport: 'मदत आणि प्रश्नोत्तरे',
      signOut: 'साइन आउट',
      languageSubtitle: 'CivicAI साठी तुमची पसंतीची भाषा निवडा',
      selected: 'निवडलेली',
    },
  },
  Tamil: {
    nav: {
      home: 'முகப்பு',
      complaints: 'புகார்கள்',
      notifications: 'அறிவிப்புகள்',
      profile: 'சுயவிவரம்',
    },
    status: {
      all: 'அனைத்தும்',
      Submitted: 'சமர்ப்பிக்கப்பட்டது',
      'Under Review': 'பரிசீலனையில்',
      'In Progress': 'நடைபெறுகிறது',
      Resolved: 'தீர்க்கப்பட்டது',
      Rejected: 'நிராகரிக்கப்பட்டது',
    },
    home: {
      hello: 'வணக்கம்',
      welcomeBack: 'மீண்டும் வருக',
      civicImpact: 'உங்கள் குடிமைப் பங்களிப்பு',
      reportsSuffix: 'புகார்கள்',
      helpingCommunity: 'உங்கள் பகுதியை மேம்படுத்த உதவுகிறது',
      resolved: 'தீர்க்கப்பட்டது',
      pending: 'நிலுவையில்',
      report: 'புகார்',
      myIssues: 'என் புகார்கள்',
      nearby: 'அருகில்',
      history: 'வரலாறு',
      recentComplaints: 'சமீபத்திய புகார்கள்',
      seeAll: 'அனைத்தும் >',
    },
    grievance: {
      title: 'புகார் சமர்ப்பிக்கவும்',
      stepCapture: 'புகைப்படம் & விவரம்',
      captureTitle: 'பிரச்சனை புகைப்படம் எடுக்கவும்',
      captureSub:
        'CivicAI தானாகவே பிரிவு, துறை மற்றும் விவரங்களை சரிபார்க்கிறது.',
      openCamera: 'கேமரா திறக்கவும்',
      analyzingPhoto: 'புகைப்படத்தை ஆய்வு செய்து புகார் விவரத்தை உருவாக்குகிறது...',
      imageAnalysisFailed: 'புகைப்படத்தை ஆய்வு செய்ய முடியவில்லை. சிக்கலை நீங்களே விவரிக்கவும்.',
      categoryLabel: 'புகார் பிரிவு',
      describeLabel: 'பிரச்சனையை விவரிக்கவும்',
      describePlaceholder:
        'எ.கா. மெயின் ரோடு பேருந்து நிறுத்தம் அருகே பெரிய பள்ளம் உள்ளது.',
      detectingLocation: 'தற்போதைய இடம் கண்டறியப்படுகிறது...',
      refresh: 'புதுப்பிக்கவும்',
      retry: 'மீண்டும் முயற்சி',
      runAnalysis: 'AI பகுப்பாய்வு & மதிப்பாய்வு',
    },
    ai: {
      title: 'AI புகார் பகுப்பாய்வு',
      triageComplete: 'CIVICAI பகுப்பாய்வு முடிந்தது',
      suggestedDept: 'பரிந்துரைக்கப்பட்ட துறை',
      reportLocation: 'புகார் இடம்',
      duplicatePassed: 'நகல் சோதனை தேர்ச்சி',
      duplicateFound: 'இதேபோன்ற புகார் உள்ளது',
      completenessTitle: 'விவர முழுமை சோதனை',
      routingReady: 'துறைக்கு அனுப்ப தயார்',
      confirmSubmit: 'உறுதிசெய்து புகார் அனுப்பவும்',
      editCategory: 'பிரிவை கைமுறையாக மாற்றவும்',
    },
    complaints: {
      title: 'என் புகார்கள்',
      resolved: 'தீர்க்கப்பட்டது',
      active: 'செயலில்',
      successfullyClosed: 'வெற்றிகரமாக முடிக்கப்பட்டது',
      inQueue: 'துறை வரிசையில் உள்ளது',
      trackTimeline: 'நிலையை கண்காணிக்கவும்',
      viewDetails: 'விவரங்கள்',
      rateResolution: 'மதிப்பீடு',
      searchPlaceholder: '#CIV எண், தெரு அல்லது பிரிவு தேடுக...',
    },
    notifications: {
      title: 'அறிவிப்புகள்',
      markAllRead: 'அனைத்தும் படித்ததாக குறி',
      all: 'அனைத்தும்',
      complaintUpdates: 'புகார் புதுப்பிப்புகள்',
      officialAlerts: 'அதிகாரப்பூர்வ அறிவிப்புகள்',
      allCaughtUp: 'புதிய அறிவிப்புகள் இல்லை',
    },
    profile: {
      title: 'சுயவிவரம்',
      editProfile: 'சுயவிவரம் திருத்து',
      citizenId: 'குடிமகன் எண்',
      personalInfo: 'தனிப்பட்ட தகவல்',
      savedAddresses: 'சேமித்த முகவரிகள்',
      languagePreferences: 'மொழி விருப்பம்',
      accessibilitySettings: 'அணுகல்தன்மை அமைப்புகள்',
      privacySecurity: 'தனியுரிமை & பாதுகாப்பு',
      helpSupport: 'உதவி & கேள்விகள்',
      signOut: 'வெளியேறு',
      languageSubtitle: 'CivicAI செயலிக்கான மொழியைத் தேர்ந்தெடுக்கவும்',
      selected: 'தேர்ந்தெடுக்கப்பட்டது',
    },
  },
  Kannada: {
    nav: {
      home: 'ಮುಖಪುಟ',
      complaints: 'ದೂರುಗಳು',
      notifications: 'ಸೂಚನೆಗಳು',
      profile: 'ಪ್ರೊಫೈಲ್',
    },
    status: {
      all: 'ಎಲ್ಲಾ',
      Submitted: 'ಸಲ್ಲಿಸಲಾಗಿದೆ',
      'Under Review': 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ',
      'In Progress': 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
      Resolved: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
      Rejected: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ',
    },
    home: {
      hello: 'ನಮಸ್ಕಾರ',
      welcomeBack: 'ಮತ್ತೆ ಸ್ವಾಗತ',
      civicImpact: 'ನಿಮ್ಮ ನಾಗರಿಕ ಕೊಡುಗೆ',
      reportsSuffix: 'ವರದಿಗಳು',
      helpingCommunity: 'ನಿಮ್ಮ ಪ್ರದೇಶವನ್ನು ಸುಧಾರಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತಿದೆ',
      resolved: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
      pending: 'ಬಾಕಿ ಇದೆ',
      report: 'ವರದಿ',
      myIssues: 'ನನ್ನ ದೂರುಗಳು',
      nearby: 'ಹತ್ತಿರದವು',
      history: 'ಇತಿಹಾಸ',
      recentComplaints: 'ಇತ್ತೀಚಿನ ದೂರುಗಳು',
      seeAll: 'ಎಲ್ಲಾ ನೋಡಿ >',
    },
    grievance: {
      title: 'ದೂರು ಸಲ್ಲಿಸಿ',
      stepCapture: 'ಫೋಟೋ ಮತ್ತು ವಿವರಣೆ',
      captureTitle: 'ಸಮಸ್ಯೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ',
      captureSub:
        'CivicAI ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವಿಭಾಗ, ಇಲಾಖೆ ಮತ್ತು ವಿವರಗಳ ಪೂರ್ಣತೆಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.',
      openCamera: 'ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ',
      analyzingPhoto: 'ಫೋಟೋವನ್ನು ವಿಶ್ಲೇಷಿಸಿ ದೂರಿನ ವಿವರಣೆಯನ್ನು ರಚಿಸಲಾಗುತ್ತಿದೆ...',
      imageAnalysisFailed: 'ಫೋಟೋವನ್ನು ವಿಶ್ಲೇಷಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸಮಸ್ಯೆಯನ್ನು ನೀವೇ ವಿವರಿಸಿ.',
      categoryLabel: 'ದೂರು ವಿಭಾಗ',
      describeLabel: 'ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ',
      describePlaceholder:
        'ಉದಾ. ಮುಖ್ಯ ರಸ್ತೆ ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ.',
      detectingLocation: 'ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ...',
      refresh: 'ರಿಫ್ರೆಶ್',
      retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
      runAnalysis: 'AI ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಪರಿಶೀಲನೆ',
    },
    ai: {
      title: 'AI ದೂರು ವಿಶ್ಲೇಷಣೆ',
      triageComplete: 'CIVICAI ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ',
      suggestedDept: 'ಸೂಚಿಸಿದ ಇಲಾಖೆ',
      reportLocation: 'ದೂರು ಸ್ಥಳ',
      duplicatePassed: 'ನಕಲು ಪರಿಶೀಲನೆ ಯಶಸ್ವಿ',
      duplicateFound: 'ಇದೇ ರೀತಿಯ ಸಕ್ರಿಯ ದೂರು ಕಂಡುಬಂದಿದೆ',
      completenessTitle: 'ವಿವರ ಪೂರ್ಣತೆ ಪರಿಶೀಲನೆ',
      routingReady: 'ಇಲಾಖೆಗೆ ಕಳುಹಿಸಲು ಸಿದ್ಧವಾಗಿದೆ',
      confirmSubmit: 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ದೂರು ಸಲ್ಲಿಸಿ',
      editCategory: 'ವಿಭಾಗವನ್ನು ಕೈಯಾರೆ ಬದಲಾಯಿಸಿ',
    },
    complaints: {
      title: 'ನನ್ನ ದೂರುಗಳು',
      resolved: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
      active: 'ಸಕ್ರಿಯ',
      successfullyClosed: 'ಯಶಸ್ವಿಯಾಗಿ ಮುಚ್ಚಲಾಗಿದೆ',
      inQueue: 'ಇಲಾಖೆಯ ಸರದಿಯಲ್ಲಿದೆ',
      trackTimeline: 'ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
      viewDetails: 'ವಿವರಗಳನ್ನು ನೋಡಿ',
      rateResolution: 'ರೇಟಿಂಗ್ ನೀಡಿ',
      searchPlaceholder: '#CIV ಐಡಿ, ರಸ್ತೆ ಅಥವಾ ವಿಭಾಗ ಹುಡುಕಿ...',
    },
    notifications: {
      title: 'ಸೂಚನೆಗಳು',
      markAllRead: 'ಎಲ್ಲವನ್ನೂ ಓದಿದಂತೆ ಗುರುತಿಸಿ',
      all: 'ಎಲ್ಲಾ',
      complaintUpdates: 'ದೂರು ಅಪ್‌ಡೇಟ್‌ಗಳು',
      officialAlerts: 'ಅಧಿಕೃತ ಎಚ್ಚರಿಕೆಗಳು',
      allCaughtUp: 'ಹೊಸ ಸೂಚನೆಗಳಿಲ್ಲ',
    },
    profile: {
      title: 'ಪ್ರೊಫೈಲ್',
      editProfile: 'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ',
      citizenId: 'ನಾಗರಿಕ ಐಡಿ',
      personalInfo: 'ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ',
      savedAddresses: 'ಉಳಿಸಿದ ವಿಳಾಸಗಳು',
      languagePreferences: 'ಭಾಷಾ ಆದ್ಯತೆಗಳು',
      accessibilitySettings: 'ಪ್ರವೇಶ್ಯತೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
      privacySecurity: 'ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆ',
      helpSupport: 'ಸಹಾಯ ಮತ್ತು ಪ್ರಶ್ನೋತ್ತರ',
      signOut: 'ಸೈನ್ ಔಟ್',
      languageSubtitle: 'CivicAI ಅಪ್ಲಿಕೇಶನ್‌ಗಾಗಿ ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      selected: 'ಆಯ್ಕೆಯಾಗಿದೆ',
    },
  },
};
