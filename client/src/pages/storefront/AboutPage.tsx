import { Link } from 'react-router-dom';
import { paths } from '../../routes/paths';
import Button from '../../components/zogone/Button';
import { ABOUT } from '../../content/site';
import './ContentPages.css';

export default function AboutPage() {
  return (
    <article className="zg-content zg-container">
      <p className="zg-breadcrumb">Home / About Us</p>
      <h1>{ABOUT.h1}</h1>

      <section>
        <h2>{ABOUT.storyTitle}</h2>
        <p>{ABOUT.storyLead}</p>
        <p>{ABOUT.storyBody}</p>
      </section>

      <section>
        <h2>Our Mission</h2>
        <p>{ABOUT.mission}</p>
      </section>

      <section>
        <h2>Made With Care</h2>
        <p>{ABOUT.madeWithCare}</p>
      </section>

      <section className="zg-content__cta">
        <Link to={paths.shop}>
          <Button>SHOP NOW</Button>
        </Link>
      </section>
    </article>
  );
}
