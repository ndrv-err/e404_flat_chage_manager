import { Card, Row, Col, Statistic } from 'antd';
import { HomeOutlined, EuroOutlined, AreaChartOutlined, CalendarOutlined } from '@ant-design/icons';
import { useFilteredFlats } from '../store/useFlatsStore';
import { formatPrice, formatDate } from '../utils/formatters';
import { useMemo } from 'react';

export const DataOverview = () => {
	const filteredFlats = useFilteredFlats();

	const stats = useMemo(() => {
		if (filteredFlats.length === 0) {
			return {
				count: 0,
				avgPrice: 0,
				minPrice: 0,
				maxPrice: 0,
				avgPricePerSqm: 0,
				avgArea: 0,
				dateRange: { from: null, to: null },
			};
		}

		const prices = filteredFlats.map((f) => f.priceNum);
		const pricesPerSqm = filteredFlats.map((f) => f.pricePerSqmNum);
		const areas = filteredFlats.map((f) => f.areaNum);
		const dates = filteredFlats.map((f) => f.dateObj.getTime());

		return {
			count: filteredFlats.length,
			avgPrice: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
			minPrice: Math.min(...prices),
			maxPrice: Math.max(...prices),
			avgPricePerSqm: Math.round(pricesPerSqm.reduce((a, b) => a + b, 0) / pricesPerSqm.length),
			avgArea: (areas.reduce((a, b) => a + b, 0) / areas.length).toFixed(1),
			dateRange: {
				from: new Date(Math.min(...dates)),
				to: new Date(Math.max(...dates)),
			},
		};
	}, [filteredFlats]);

	return (
		<Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
			<Col xs={24} sm={12} md={8} lg={4}>
				<Card size='small'>
					<Statistic title='Total Sales' value={stats.count} prefix={<HomeOutlined />} />
				</Card>
			</Col>
			<Col xs={24} sm={12} md={8} lg={4}>
				<Card size='small'>
					<Statistic title='Avg Price' value={formatPrice(stats.avgPrice)} prefix={<EuroOutlined />} suffix='€' />
				</Card>
			</Col>
			<Col xs={24} sm={12} md={8} lg={4}>
				<Card size='small'>
					<Statistic title='Min Price' value={formatPrice(stats.minPrice)} suffix='€' valueStyle={{ color: '#52c41a' }} />
				</Card>
			</Col>
			<Col xs={24} sm={12} md={8} lg={4}>
				<Card size='small'>
					<Statistic title='Max Price' value={formatPrice(stats.maxPrice)} suffix='€' valueStyle={{ color: '#ff4d4f' }} />
				</Card>
			</Col>
			<Col xs={24} sm={12} md={8} lg={4}>
				<Card size='small'>
					<Statistic title='Avg €/m²' value={formatPrice(stats.avgPricePerSqm)} prefix={<AreaChartOutlined />} />
				</Card>
			</Col>
			<Col xs={24} sm={12} md={8} lg={4}>
				<Card size='small'>
					<Statistic title='Avg Area' value={stats.avgArea} suffix='m²' />
				</Card>
			</Col>
			<Col xs={24}>
				<Card size='small'>
					<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
						<CalendarOutlined />
						<span>
							<strong>Date Range:</strong>{' '}
							{stats.dateRange.from && stats.dateRange.to ? `${formatDate(stats.dateRange.from)} — ${formatDate(stats.dateRange.to)}` : 'N/A'}
						</span>
					</div>
				</Card>
			</Col>
		</Row>
	);
};
