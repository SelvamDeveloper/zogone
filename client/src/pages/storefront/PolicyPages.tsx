import type { ReactNode } from 'react';
import './ContentPages.css';

type Props = {
  title: string;
  children: ReactNode;
};

function PolicyLayout({ title, children }: Props) {
  return (
    <article className="zg-content zg-container">
      <p className="zg-breadcrumb">Home / {title}</p>
      <h1>{title}</h1>
      {children}
    </article>
  );
}

export function ShippingPolicyPage() {
  return (
    <PolicyLayout title="Shipping Policy">
      <section>
        <h2>Dispatch</h2>
        <p>
          Orders are typically packed within 2–4 business days after payment confirmation. Handmade
          pieces may take slightly longer during active drops.
        </p>
      </section>
      <section>
        <h2>Delivery</h2>
        <p>
          Domestic India delivery usually takes 3–7 business days after dispatch. You will receive
          tracking once the courier scans your parcel.
        </p>
      </section>
      <section>
        <h2>Shipping charges</h2>
        <p>
          Free shipping may apply on eligible drop orders. Any fee is shown at checkout before you
          pay.
        </p>
      </section>
    </PolicyLayout>
  );
}

export function ReturnsPolicyPage() {
  return (
    <PolicyLayout title="Return Policy">
      <section>
        <h2>Window</h2>
        <p>
          Unused items in original packaging may be returned within 7 days of delivery. Contact
          hello@zogone.com to start a return.
        </p>
      </section>
      <section>
        <h2>Handmade note</h2>
        <p>
          Bleach-art variance, edge irregularity, and slight tonal differences are part of the craft
          and are not treated as defects.
        </p>
      </section>
    </PolicyLayout>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyLayout title="Privacy Policy">
      <section>
        <h2>What we collect</h2>
        <p>
          We collect account details, order information, and emails you share for drop alerts so we
          can fulfil orders and communicate about releases.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          For privacy requests, email <a href="mailto:hello@zogone.com">hello@zogone.com</a>.
        </p>
      </section>
    </PolicyLayout>
  );
}
