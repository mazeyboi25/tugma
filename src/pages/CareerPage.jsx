import { Route, Sparkles } from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import { getCareerReadiness } from "../utils/careerReadiness";
import CareerFocusTabs from "../components/career/CareerFocusTabs";
import OpportunityImpact from "../components/career/OpportunityImpact";
import LearningRecommendations from "../components/career/LearningRecommendations";
import "./CareerPage.css";

function CareerPage() {
  const { profile } = useProfile();
  const tracks = getCareerReadiness(profile);
  const strongest = tracks[0];

  return (
    <div className="career-page">
      <header className="career-page__header">
        <span>Career readiness</span>
        <h1>Career readiness</h1>
        <p>Compare your current skills with each target role and see the gaps that affect your matches.</p>
      </header>

      <section className="career-hero">
        <div className="career-hero__icon"><Route size={22} strokeWidth={1.7}/></div>
        <div className="career-hero__copy">
          <span>Strongest direction</span>
          <h2>{strongest.title}</h2>
          <p>{strongest.description}</p>
        </div>
        <div className="career-hero__score"><strong>{strongest.score}%</strong><span>ready</span></div>
      </section>

      <section className="career-tracks">
        <div className="career-section-heading"><div><span>Role lanes</span><h2>How your skills line up</h2></div><Sparkles size={17} strokeWidth={1.7}/></div>
        <CareerFocusTabs tracks={tracks} />
      </section>
      <OpportunityImpact />
      <LearningRecommendations />
    </div>
  );
}
export default CareerPage;
