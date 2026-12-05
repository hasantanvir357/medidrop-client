import Section from './Section';
import SectionHeading from './SectionHeading';
import FeatureCard from './FeatureCard';
import { SERVICES } from './content';

/** Core medical delivery capabilities. */
export default function Services() {
  return (
    <Section tone="muted">
      <SectionHeading
        eyebrow="Medical delivery services"
        title="Delivery capabilities that keep medicine safe"
        subtitle="From STAT runs to cold-chain parcels, our service covers the full range of medical delivery needs."
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((service) => (
          <FeatureCard
            key={service.title}
            icon={service.icon}
            title={service.title}
            description={service.description}
            accent="emerald"
          />
        ))}
      </div>
    </Section>
  );
}
