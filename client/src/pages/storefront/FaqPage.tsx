import './ContentPages.css';

const FAQS = [
  {
    q: 'What shipping methods are available?',
    a: 'We ship across India via standard courier partners. Tracking is shared after dispatch.',
  },
  {
    q: 'Do you ship internationally?',
    a: 'International shipping is limited and announced per drop. Contact hello@zogone.com for current options.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Most domestic orders arrive in 3–7 business days after dispatch, depending on your location.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'UPI, cards, and netbanking via Razorpay. Cash on delivery may be available on select orders.',
  },
  {
    q: 'How can I return a product?',
    a: 'Unused pieces in original packaging may be returned within 7 days. Handmade bleach variance is not a defect.',
  },
  {
    q: 'Are the pieces really limited?',
    a: 'Yes. Each drop has a fixed edition size. When it sells out, that edition closes.',
  },
];

export default function FaqPage() {
  return (
    <div className="zg-content zg-container">
      <p className="zg-breadcrumb">Home / FAQ</p>
      <h1>FAQ</h1>
      <p>If you have other questions, email hello@zogone.com.</p>
      <div className="zg-faq">
        {FAQS.map((item) => (
          <details key={item.q} className="zg-faq__item">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
