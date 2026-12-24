import LegalDocumentPage from '../../components/LegalDocumentPage';

export const metadata = {
  title: 'Refund & Cancellation Policy | Teach Me Legal',
  description:
    'Read Teach Me Legal refund, cancellation, duplicate transaction, and technical support guidelines for online legal courses and digital PDF books.',
};

const REFUND_HIGHLIGHTS = [
  {
    label: 'Digital Delivery',
    title: 'Instant Access Goods',
    description:
      'PDF e-books, judiciary notes, and digital courses unlock immediately upon verified payment, making completed digital deliveries non-returnable.',
  },
  {
    label: 'Billing Protection',
    title: 'Duplicate Charges Refunded',
    description:
      'Accidental double debits or failed-order charges where access was not provisioned are verified and refunded promptly.',
  },
  {
    label: 'Dedicated Resolution',
    title: '48-Hour Support Review',
    description:
      'Report broken links, inaccessible files, or billing errors within 7 days to info@teachmelegal.com for fast resolution.',
  },
];

const REFUND_SECTIONS = [
  {
    id: 'general-principle',
    number: '01',
    title: 'General Policy on Digital Products & Courses',
    paragraphs: [
      'Teach Me Legal provides digital legal education resources—including structured video lecture series, judiciary preparation notes, case-law compilations, and downloadable PDF e-books.',
      'Because digital study materials and online courses become accessible immediately once your payment is verified, purchases of digital books, PDFs, and already-accessed online courses are generally final and non-refundable once delivered or downloaded.',
    ],
  },
  {
    id: 'eligible-refund-cases',
    number: '02',
    title: 'When You Are Eligible for a Refund',
    paragraphs: [
      'We believe in fair treatment for every learner. A full or partial refund will be approved after verification in the following circumstances:',
    ],
    bullets: [
      {
        lead: 'Duplicate or Double Payment',
        text: 'You were debited more than once for the same order or course due to a payment gateway or network retry.',
      },
      {
        lead: 'Debited Amount Without Access',
        text: 'Funds were deducted from your bank/UPI/card via Razorpay, but the order failed and access to the purchased course or PDF was never granted.',
      },
      {
        lead: 'Verified Technical Unavailability',
        text: 'A purchased digital file or course module is corrupted or inaccessible and our support team cannot restore working access within 3 business days of your report.',
      },
      {
        lead: 'Cancelled Live Batch / Program',
        text: 'If Teach Me Legal cancels or permanently discontinues an announced live cohort or workshop prior to delivery, enrolled participants receive a 100% refund.',
      },
    ],
  },
  {
    id: 'non-refundable-situations',
    number: '03',
    title: 'Non-Refundable Situations',
    paragraphs: [
      'To protect intellectual property and maintain affordable legal education pricing for all students, refunds cannot be issued in the following cases:',
    ],
    bullets: [
      {
        lead: 'Completed Digital Downloads',
        text: 'Orders where PDF e-books, judiciary notes, or Google Drive study packs have already been downloaded or accessed.',
      },
      {
        lead: 'Change of Mind After Access',
        text: 'Requests made simply due to change of mind, exam date changes, or misunderstanding of freely listed syllabus/course descriptions.',
      },
      {
        lead: 'Account Misuse or Policy Violation',
        text: 'Suspension resulting from unauthorized sharing, redistribution, or commercial resale of copyrighted Teach Me Legal course videos or notes.',
      },
    ],
  },
  {
    id: 'cancellations',
    number: '04',
    title: 'Order Cancellations',
    paragraphs: [
      'Instant digital purchases (PDF notes and self-paced recorded courses) are fulfilled automatically right after checkout and therefore cannot be cancelled once payment succeeds.',
      'For any upcoming scheduled workshop or pre-ordered batch that has not yet commenced or unlocked materials, you may request a cancellation prior to batch start by emailing info@teachmelegal.com with your Order ID.',
    ],
  },
  {
    id: 'how-to-request',
    number: '05',
    title: 'How to Request a Billing Review or Refund',
    paragraphs: [
      'If you experienced a failed payment, duplicate charge, or broken download link, please reach out within 7 calendar days of the transaction with:',
    ],
    bullets: [
      {
        lead: 'Registered Email & Name',
        text: 'The email address used at checkout or inside your Teach Me Legal account.',
      },
      {
        lead: 'Razorpay Payment / Order ID',
        text: 'The transaction reference (e.g., pay_... or order_...) shown on your confirmation receipt or bank statement.',
      },
      {
        lead: 'Brief Issue Summary',
        text: 'A short note explaining whether it was a double debit, failed access, or corrupted file—screenshots help us resolve it faster.',
      },
    ],
  },
  {
    id: 'refund-timelines',
    number: '06',
    title: 'Processing Method & Timelines',
    paragraphs: [
      'Every request submitted to info@teachmelegal.com or +91 94725 68264 is reviewed within 2 business days.',
      'Once approved, refunds are initiated back to your original payment method (UPI, debit/credit card, or net banking) via Razorpay. Depending on your issuing bank or UPI provider, the credited amount typically reflects within 5 to 7 business days.',
    ],
  },
  {
    id: 'support-details',
    number: '07',
    title: 'Grievance & Billing Support',
    paragraphs: [
      'For refund, cancellation, or order assistance, please contact Teach Me Legal Support at info@teachmelegal.com, call +91 94725 68264, or write to Dwarka, Delhi - 110059.',
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalDocumentPage
      badge="BILLING & ENROLLMENT TERMS"
      title="Refund &"
      accentTitle="Cancellation Policy"
      subtitle="Clear, fair terms governing digital legal study notes, online courses, Razorpay payment protections, and billing assistance."
      lastUpdated="December 2026"
      highlights={REFUND_HIGHLIGHTS}
      sections={REFUND_SECTIONS}
      crossLink={{
        eyebrow: 'RELATED POLICY',
        title: 'Privacy Policy',
        description:
          'See how Teach Me Legal protects your student profile, study access records, and encrypted Razorpay transactions.',
        href: '/privacy',
        cta: 'Read Privacy Policy',
      }}
    />
  );
}
