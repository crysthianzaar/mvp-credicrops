import { ScoreReportDetailPage } from '@/components/screens/score-report/score-report-detail-page';

export const metadata = { title: 'Score Report' };

export default async function ScoreReportByIdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ScoreReportDetailPage id={id} />;
}
