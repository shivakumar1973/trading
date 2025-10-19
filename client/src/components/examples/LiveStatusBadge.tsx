import LiveStatusBadge from '../LiveStatusBadge';

export default function LiveStatusBadgeExample() {
  return (
    <div className="flex flex-col gap-4">
      <LiveStatusBadge isLive={true} latency={42} />
      <LiveStatusBadge isLive={false} />
    </div>
  );
}
