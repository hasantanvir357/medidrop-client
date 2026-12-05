import Section from './Section';
import SectionHeading from './SectionHeading';
import FeatureCard from './FeatureCard';
import { FEATURES } from './content';

/** Four reasons to choose MediDrop. */
export default function WhyChooseUs() {
  return (
    <Section tone="white">
      <SectionHeading
        eyebrow="Why choose us"
        title="Built for medicine, not just parcels"
        subtitle="Every part of the delivery flow is designed around pharmacy orders, prescriptions and patient trust."
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature, index) => (
          <FeatureCard
            key={feature.title}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
            accent={index % 2 === 0 ? 'sky' : 'emerald'}
          />
        ))}
      </div>
    </Section>
  );
}
