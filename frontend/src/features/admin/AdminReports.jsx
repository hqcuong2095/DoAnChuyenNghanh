import React, { useState } from 'react';
import { EmptyState, MetricCard } from '../../components/common';
import CourtIcon from '../../components/common/CourtIcon';
import { money } from '../../utils';
import AdminHeading from './AdminHeading';
import { buildAdminReport, defaultReportFilters } from './adminReport';

export default function AdminReports({ filters, bookings, transactions, courts, onApply }) {
  const [draft, setDraft] = useState(filters);
  const activeCourt = courts.some(court => court.id === filters.courtId) ? filters.courtId : 'all';
  const report = buildAdminReport({ bookings, transactions, courts, filters: { ...filters, courtId: activeCourt } });
  const chartRows = report.rows.filter(row => row.revenue > 0).sort((first, second) => second.revenue - first.revenue);

  const change = event => {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
  };
  const apply = event => {
    event.preventDefault();
    const { courtId, month } = Object.fromEntries(new FormData(event.currentTarget));
    onApply({ courtId, month });
  };
  const reset = () => {
    const defaults = defaultReportFilters();
    setDraft(defaults);
    onApply(defaults);
  };

  return <div className="admin-page">
    <AdminHeading icon="chart" title="Thống kê & báo cáo" description="Theo dõi lượt đặt và doanh thu theo sân và ngày chơi." />
    <form className="admin-panel admin-report-filters" onSubmit={apply}>
      <label className="field"><span className="field-label">Sân</span>
        <select className="field-control" name="courtId" value={courts.some(court => court.id === draft.courtId) ? draft.courtId : 'all'} onChange={change}>
          <option value="all">Tất cả sân</option>{courts.map(court => <option key={court.id} value={court.id}>{court.name} · {court.address}</option>)}
        </select>
      </label>
      <label className="field"><span className="field-label">Tháng</span><input className="field-control" name="month" type="month" required value={draft.month} onChange={change} /></label>
      <div className="admin-row-actions">
        <button type="button" className="btn btn-outline" onClick={reset}>Đặt lại</button>
        <button type="submit" className="btn btn-primary"><CourtIcon name="filter" /> Áp dụng</button>
      </div>
    </form>
    <section className="admin-metrics" aria-label={`Chỉ số báo cáo · ${report.label}`}>
      <MetricCard icon={<CourtIcon name="wallet" />} label="Doanh thu" value={money(report.revenue)} detail="Giao dịch thành công của đơn đã xác nhận hoặc hoàn thành" />
      <MetricCard icon={<CourtIcon name="calendar" />} label="Lượt đặt hợp lệ" value={report.bookingCount} detail="Đơn đã xác nhận hoặc hoàn thành" />
      <MetricCard icon={<CourtIcon name="chart" />} label="Đơn đã thanh toán" value={report.paidOrders} detail={report.label} tone="neutral" />
    </section>
    <div className="admin-split admin-report-grid">
      <section className="admin-panel">
        <header className="admin-toolbar"><div><h2>Kết quả theo sân</h2><p aria-live="polite">{report.label}</p></div></header>
        {report.rows.length ? <div className="table-wrap admin-table-wrap" tabIndex={0} role="region" aria-label="Kết quả theo sân">
          <table className="admin-table admin-report-table">
            <thead><tr><th scope="col">Sân</th><th scope="col">Lượt đặt</th><th scope="col">Đã thanh toán</th><th scope="col">Doanh thu</th></tr></thead>
            <tbody>{report.rows.map(row => <tr key={row.courtId}><th scope="row">{row.name}</th><td>{row.bookingCount}</td><td>{row.paidOrders}</td><td>{money(row.revenue)}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row">Tổng cộng</th><td>{report.bookingCount}</td><td>{report.paidOrders}</td><td>{money(report.revenue)}</td></tr></tfoot>
          </table>
        </div> : <EmptyState title="Chưa có sân" detail="Thêm sân để bắt đầu theo dõi số liệu." icon={<CourtIcon name="football" />} />}
      </section>
      <section className="admin-panel">
        <header className="admin-toolbar"><div><h2>Doanh thu theo sân</h2><p>{chartRows.length} sân có doanh thu</p></div></header>
        {chartRows.length ? <ul className="admin-chart">
          {chartRows.map(row => <li key={row.courtId}>
            <div><span>{row.name}</span><strong>{money(row.revenue)}</strong></div>
            <span className="admin-chart-track" aria-hidden="true"><span style={{ width: `${(row.revenue / chartRows[0].revenue) * 100}%` }} /></span>
          </li>)}
        </ul> : <EmptyState title="Chưa có doanh thu trong kỳ" detail="Doanh thu xuất hiện khi có giao dịch thành công của đơn hợp lệ." icon={<CourtIcon name="chart" />} />}
      </section>
    </div>
  </div>;
}
