import ConfidenceBar from '../ConfidenceBar';

export default function ConfidenceBarExample() {
  return (
    <div className="space-y-4 w-64">
      <ConfidenceBar value={85} label="High Confidence" />
      <ConfidenceBar value={62} label="Medium Confidence" />
      <ConfidenceBar value={34} label="Low Confidence" />
    </div>
  );
}
