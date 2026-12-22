import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { WorkIndex } from '@/components/WorkIndex';

export const metadata: Metadata = { title: 'Work', description: 'Agents, machine learning and full-stack projects by Lokesh Babu.' };

export default function Work() {
  return (
    <>
      <div className="wrap page">
        <h1>Things I have built</h1>
        <p className="lead" style={{ marginTop: 20 }}>Each one began with a problem I could describe in a sentence. Some I built alone, others with a team.</p>
        <WorkIndex />
      </div>
      <Footer />
    </>
  );
}
