export default function StatCard({ label, value, loading, color, icon }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-all duration-300 flex-1">
      {/* Icon and Label */}
      <div className="flex items-center gap-4 mb-4">
        {icon && (
          <div className={`w-12 h-12 rounded-xl ${color?.bg || 'bg-blue-50'} flex items-center justify-center flex-shrink-0`}>
            <div className={color?.text || 'text-blue-600'}>
              {icon}
            </div>
          </div>
        )}
        <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
          {label}
        </p>
      </div>

      {/* Value */}
      {loading ? (
        <div className="h-10 w-20 bg-gray-200 rounded-lg animate-pulse" />
      ) : (
        <p className="text-4xl font-bold text-gray-900 leading-tight">{value ?? "—"}</p>
      )}
    </div>
  );
}