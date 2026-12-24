import LegalDocumentPage from '../../components/LegalDocumentPage';

export const metadata = {
  title: 'Privacy Policy | Teach Me Legal',
  description:
    'Learn how Teach Me Legal collects, uses, stores, and protects student, reader, and payment information across courses and study materials.',
};

const PRIVACY_HIGHLIGHTS = [
  {
    label: 'Data Minimization',
    title: 'Only Essential Details',
    description:
      'We collect only the name, contact, and enrollment details needed to deliver courses, digital notes, and support.',
  },
  {
    label: 'Payment Security',
    title: 'Processed via Razorpay',
    description:
      'Card, UPI, and banking credentials are handled directly over encrypted Razorpay payment rails—never stored on our servers.',
  },
  {
    label: 'Student Control',
    title: 'Access & Deletion Rights',
    description:
      'You may request review, correction, or deletion of your account information at any time via info@teachmelegal.com.',
  },
];

const PRIVACY_SECTIONS = [
  {
    id: 'overview',
    number: '01',
    title: 'Overview & Scope',
    paragraphs: [
      'Teach Me Legal ("we", "our", "us"), led by Advocate Prashant Jha, is committed to safeguarding the privacy of students, judiciary aspirants, legal professionals, and visitors who use our website, video courses, blog articles, and downloadable digital notes.',
      'This Privacy Policy explains what information we collect when you browse Teach Me Legal, register an account, submit an inquiry, or purchase educational courses and PDF study materials, as well as how that information is used and protected.',
    ],
  },
  {
    id: 'information-we-collect',
    number: '02',
    title: 'Information We Collect',
    paragraphs: [
      'Depending on how you interact with Teach Me Legal, we may collect the following categories of information:',
    ],
    bullets: [
      {
        lead: 'Account & Profile Details',
        text: 'Your full name, email address, and account credentials provided during registration or sign-in.',
      },
      {
        lead: 'Order & Enrollment Records',
        text: 'Course titles, digital book/PDF selections, order IDs, timestamps, and Razorpay transaction references used to unlock purchased resources.',
      },
      {
        lead: 'Chamber Inquiries & Support Messages',
        text: 'Name, email address, phone number, subject, and message details you submit through the Contact Chambers form or support email.',
      },
      {
        lead: 'Basic Site Analytics & Session Storage',
        text: 'Non-sensitive session tokens, UI theme preference (light/dark), shopping bag state, and aggregated page/article view metrics to maintain reliable site operation and understand which legal topics help learners most.',
      },
    ],
  },
  {
    id: 'how-we-use-data',
    number: '03',
    title: 'How We Use Your Information',
    paragraphs: [
      'Your personal information is used strictly to deliver and improve your legal education experience:',
    ],
    bullets: [
      {
        lead: 'Course & Study Material Access',
        text: 'Granting immediate access to purchased video modules, PDF notes, and enrolled courses inside your student dashboard.',
      },
      {
        lead: 'Payment Verification & Receipts',
        text: 'Confirming Razorpay payment signatures, preventing duplicate charges or fraud, and maintaining transaction records.',
      },
      {
        lead: 'Student & Consultation Support',
        text: 'Responding to questions about study materials, technical PDF downloads, or legal mentorship inquiries.',
      },
      {
        lead: 'Platform Integrity & Security',
        text: 'Protecting admin and student routes against unauthorized access, abuse, or automated scraping.',
      },
    ],
  },
  {
    id: 'payment-processing',
    number: '04',
    title: 'Payments & Third-Party Services',
    paragraphs: [
      'All online payments on Teach Me Legal are processed through Razorpay. When you complete a purchase at checkout, sensitive payment details such as credit/debit card numbers, UPI PINs, or net-banking credentials are transmitted directly to Razorpay over PCI-DSS compliant TLS encryption.',
      'Teach Me Legal receives only payment verification tokens, order identifiers, and payment status from Razorpay—never your raw card or banking credentials. Our platform may also link to hosted Google Drive study materials, YouTube legal lectures, or WhatsApp support channels, each governed by their respective platform privacy terms when accessed.',
    ],
  },
  {
    id: 'cookies-and-storage',
    number: '05',
    title: 'Cookies, Local Storage & Session Security',
    paragraphs: [
      'We use essential HTTP cookies and browser storage strictly to keep your shopping cart intact, remember your light/dark theme preference, and maintain secure authentication sessions.',
      'We do not sell, rent, or trade your personal information or browsing behavior to third-party ad networks or data brokers.',
    ],
  },
  {
    id: 'data-retention-and-rights',
    number: '06',
    title: 'Data Retention, Security & Your Rights',
    paragraphs: [
      'We retain account and enrollment data for as long as needed to maintain your course/material access, comply with applicable Indian tax and accounting laws, and resolve billing disputes.',
      'You may write to info@teachmelegal.com at any time to request access to your personal details, ask us to correct inaccurate records, or request deletion of your learner account (subject to statutory billing retention requirements).',
    ],
  },
  {
    id: 'contact-and-updates',
    number: '07',
    title: 'Contact & Policy Updates',
    paragraphs: [
      'If you have any privacy questions or grievances regarding Teach Me Legal, please contact Advocate Prashant Jha & Chambers at Dwarka, Delhi - 110059, by email at info@teachmelegal.com, or by phone at +91 94725 68264.',
      'We may update this Privacy Policy periodically as our platform evolves. Any revisions take effect immediately upon publication on this page with an updated revision date.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentPage
      badge="PRIVACY & DATA PROTECTION"
      title="Privacy"
      accentTitle="Policy"
      subtitle="Transparent standards explaining how Teach Me Legal collects, safeguards, and handles student data, course enrollments, and payment information."
      lastUpdated="December 2026"
      highlights={PRIVACY_HIGHLIGHTS}
      sections={PRIVACY_SECTIONS}
      crossLink={{
        eyebrow: 'RELATED POLICY',
        title: 'Refund & Cancellation Policy',
        description:
          'Review our clear rules covering digital PDF notes, online legal courses, duplicate Razorpay payments, and cancellation support.',
        href: '/refund',
        cta: 'Read Refund Policy',
      }}
    />
  );
}
