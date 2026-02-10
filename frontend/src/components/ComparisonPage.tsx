import { useState, useEffect, useMemo } from 'react';
import { Card, Table, Typography, Spin, Alert, Space, Button, Tooltip, Popconfirm, Tag, Row, Col, Statistic } from 'antd';
import { ReloadOutlined, DeleteOutlined, DownloadOutlined, CarOutlined, InboxOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Text, Title } = Typography;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Preset {
	_id: string;
	name: string;
	title?: string;
	description?: string;
	propertyPrice: number;
	propertyValue: number;
	carSpaceValue: number;
	storageValue: number;
	downPaymentPercent: number;
	loanTermYears: number;
	interestRate: number;
	altumEnabled: boolean;
	energoeffective: boolean;
	loanAmount: number;
	monthlyPayment: number;
	totalInterest: number;
	totalRepaid: number;
	ltvRatio: number;
	actualDownPayment: number;
	altumBenefit: number;
	createdAt: string;
}

interface SaleSettings {
	sale_price_1?: { value: number; lastUpdated: string };
	sale_price_2?: { value: number; lastUpdated: string };
	realtor_commission_percent?: { value: number; lastUpdated: string };
	existing_loan_amount?: { value: number; lastUpdated: string };
}

export const ComparisonPage = () => {
	const [presets, setPresets] = useState<Preset[]>([]);
	const [presetsLoading, setPresetsLoading] = useState(true);
	const [saleSettings, setSaleSettings] = useState<SaleSettings>({});
	const [settingsLoading, setSettingsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Fetch presets
	const fetchPresets = async () => {
		setPresetsLoading(true);
		try {
			const response = await fetch(`${API_URL}/api/presets`);
			const data = await response.json();

			if (data.success) {
				setPresets(data.presets);
			}
		} catch (err) {
			console.error('Failed to fetch presets:', err);
			setError('Failed to fetch presets');
		} finally {
			setPresetsLoading(false);
		}
	};

	// Fetch sale settings
	const fetchSaleSettings = async () => {
		setSettingsLoading(true);
		try {
			const response = await fetch(`${API_URL}/api/settings/sale`);
			const data = await response.json();

			if (data.success) {
				setSaleSettings(data.settings);
			}
		} catch (err) {
			console.error('Failed to fetch sale settings:', err);
		} finally {
			setSettingsLoading(false);
		}
	};

	useEffect(() => {
		fetchPresets();
		fetchSaleSettings();
	}, []);

	// Extract sale values
	const salePrice1 = saleSettings.sale_price_1?.value || 0;
	const salePrice2 = saleSettings.sale_price_2?.value || 0;
	const commissionPercent = saleSettings.realtor_commission_percent?.value || 0;
	const existingLoan = saleSettings.existing_loan_amount?.value || 0;

	// Calculate profits
	const profit1 = salePrice1 - existingLoan - salePrice1 * (commissionPercent / 100);
	const profit2 = salePrice2 - existingLoan - salePrice2 * (commissionPercent / 100);
	const profitNoCommission1 = salePrice1 - existingLoan;
	const profitNoCommission2 = salePrice2 - existingLoan;

	// Delete preset
	const deletePreset = async (id: string) => {
		try {
			const response = await fetch(`${API_URL}/api/presets/${id}`, {
				method: 'DELETE',
			});

			const data = await response.json();

			if (data.success) {
				fetchPresets();
			}
		} catch (err) {
			console.error('Failed to delete preset:', err);
		}
	};

	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat('en-EU', {
			style: 'currency',
			currency: 'EUR',
			minimumFractionDigits: 0,
			maximumFractionDigits: 0,
		}).format(value);
	};

	const formatCurrencyShort = (value: number) => {
		return new Intl.NumberFormat('en-EU', {
			style: 'currency',
			currency: 'EUR',
			minimumFractionDigits: 0,
			maximumFractionDigits: 0,
		}).format(value);
	};

	// Profit cell renderer with actual profit (profit - down payment)
	const renderProfitCell = (profit: number, downPayment: number) => {
		const actualProfit = profit - downPayment;
		return (
			<Space direction='vertical' size={0}>
				<Text strong>{formatCurrencyShort(actualProfit)}</Text>
				<Text type='secondary' style={{ fontSize: 11 }}>
					Profit: {formatCurrencyShort(profit)}
				</Text>
			</Space>
		);
	};

	// Comparison table columns
	const comparisonColumns: ColumnsType<Preset> = [
		{
			title: 'Name',
			key: 'name',
			width: 160,
			fixed: 'left',
			render: (_, record) => (
				<Space direction='vertical' size={0}>
					<Text strong>{record.title || record.name}</Text>
					{record.description && (
						<Text type='secondary' style={{ fontSize: 12 }}>
							{record.description}
						</Text>
					)}
				</Space>
			),
		},
		{
			title: 'Property Price',
			key: 'propertyPrice',
			width: 130,
			render: (_, record) => (
				<Space direction='vertical' size={0}>
					<Text strong>{formatCurrencyShort(record.propertyPrice)}</Text>
					{(record.carSpaceValue > 0 || record.storageValue > 0) && (
						<Text type='secondary' style={{ fontSize: 11 }}>
							{record.carSpaceValue > 0 && (
								<>
									<CarOutlined /> {formatCurrencyShort(record.carSpaceValue)}{' '}
								</>
							)}
							{record.storageValue > 0 && (
								<>
									<InboxOutlined /> {formatCurrencyShort(record.storageValue)}
								</>
							)}
						</Text>
					)}
				</Space>
			),
		},
		{
			title: 'Down Payment',
			dataIndex: 'downPaymentPercent',
			key: 'downPayment',
			width: 110,
			render: (val, record) => (
				<Space direction='vertical' size={0}>
					<Text>{val}%</Text>
					<Text type='secondary' style={{ fontSize: 11 }}>
						{formatCurrencyShort(record.actualDownPayment)}
					</Text>
				</Space>
			),
		},
		{
			title: 'ALTUM',
			key: 'altum',
			width: 90,
			render: (_, record) =>
				record.altumEnabled ? (
					<Space direction='vertical' size={0}>
						<Tag color='green'>ON</Tag>
						{record.energoeffective && (
							<Tag color='blue' style={{ fontSize: 10 }}>
								ECO
							</Tag>
						)}
						<Text type='secondary' style={{ fontSize: 11 }}>
							{formatCurrencyShort(record.altumBenefit)}
						</Text>
					</Space>
				) : (
					<Tag>OFF</Tag>
				),
		},
		{
			title: 'Loan',
			dataIndex: 'loanAmount',
			key: 'loanAmount',
			width: 100,
			render: (val) => formatCurrencyShort(val),
		},
		{
			title: 'Monthly',
			dataIndex: 'monthlyPayment',
			key: 'monthlyPayment',
			width: 90,
			render: (val) => (
				<Text strong style={{ color: '#1677ff' }}>
					{formatCurrencyShort(val)}
				</Text>
			),
		},
		{
			title: 'Total Interest',
			dataIndex: 'totalInterest',
			key: 'totalInterest',
			width: 100,
			render: (val) => <Text style={{ color: '#fa8c16' }}>{formatCurrencyShort(val)}</Text>,
		},
		{
			title: (
				<Tooltip title={`Profit = ${formatCurrency(salePrice1)} - Loan - Commission`}>
					<span>Profit (P1)</span>
				</Tooltip>
			),
			key: 'profit1',
			width: 110,
			render: (_, record) => {
				const profit = salePrice1 - existingLoan - salePrice1 * (commissionPercent / 100);
				return renderProfitCell(profit, record.actualDownPayment);
			},
		},
		{
			title: (
				<Tooltip title={`Profit w/o Commission = ${formatCurrency(salePrice1)} - Loan`}>
					<span>No Comm (P1)</span>
				</Tooltip>
			),
			key: 'profitNoComm1',
			width: 110,
			render: (_, record) => {
				const profit = salePrice1 - existingLoan;
				return renderProfitCell(profit, record.actualDownPayment);
			},
		},
		{
			title: (
				<Tooltip title={`Profit = ${formatCurrency(salePrice2)} - Loan - Commission`}>
					<span>Profit (P2)</span>
				</Tooltip>
			),
			key: 'profit2',
			width: 110,
			render: (_, record) => {
				const profit = salePrice2 - existingLoan - salePrice2 * (commissionPercent / 100);
				return renderProfitCell(profit, record.actualDownPayment);
			},
		},
		{
			title: (
				<Tooltip title={`Profit w/o Commission = ${formatCurrency(salePrice2)} - Loan`}>
					<span>No Comm (P2)</span>
				</Tooltip>
			),
			key: 'profitNoComm2',
			width: 110,
			render: (_, record) => {
				const profit = salePrice2 - existingLoan;
				return renderProfitCell(profit, record.actualDownPayment);
			},
		},
		{
			title: 'LTV',
			dataIndex: 'ltvRatio',
			key: 'ltvRatio',
			width: 65,
			render: (val) => <Text style={{ color: val > 80 ? '#ff4d4f' : '#52c41a' }}>{val.toFixed(1)}%</Text>,
		},
		{
			title: 'Term',
			dataIndex: 'loanTermYears',
			key: 'term',
			width: 55,
			render: (val) => `${val}yr`,
		},
		{
			title: 'Rate',
			dataIndex: 'interestRate',
			key: 'rate',
			width: 65,
			render: (val) => `${val.toFixed(2)}%`,
		},
		{
			title: 'Actions',
			key: 'actions',
			width: 70,
			fixed: 'right',
			render: (_, record) => (
				<Popconfirm title='Delete this preset?' onConfirm={() => deletePreset(record._id)} okText='Yes' cancelText='No'>
					<Button size='small' danger icon={<DeleteOutlined />} />
				</Popconfirm>
			),
		},
	];

	const isLoading = presetsLoading || settingsLoading;

	if (isLoading) {
		return (
			<div style={{ textAlign: 'center', padding: '100px 0' }}>
				<Spin size='large' />
				<p style={{ marginTop: 16 }}>Loading comparison data...</p>
			</div>
		);
	}

	const hasSettings = salePrice1 > 0 || salePrice2 > 0;

	return (
		<div>
			{/* Sale Settings Summary */}
			<Card size='small' style={{ marginBottom: 24, background: '#f6ffed', borderColor: '#b7eb8f' }}>
				<Row gutter={[24, 16]} align='middle'>
					<Col xs={24} sm={6}>
						<Statistic title='Sales Price 1' value={salePrice1} prefix='€' valueStyle={{ color: '#1677ff' }} />
					</Col>
					<Col xs={24} sm={6}>
						<Statistic title='Sales Price 2' value={salePrice2} prefix='€' valueStyle={{ color: '#1677ff' }} />
					</Col>
					<Col xs={24} sm={6}>
						<Statistic title='Realtor Commission' value={commissionPercent} suffix='%' valueStyle={{ color: '#fa8c16' }} />
					</Col>
					<Col xs={24} sm={6}>
						<Statistic title='Existing Loan' value={existingLoan} prefix='€' valueStyle={{ color: '#ff4d4f' }} />
					</Col>
				</Row>
				{!hasSettings && (
					<Alert
						message='No sale settings configured'
						description='Go to Settings page to configure sales prices and other parameters for profit calculations.'
						type='warning'
						showIcon
						style={{ marginTop: 16 }}
					/>
				)}
			</Card>

			{/* Profit Summary */}
			{hasSettings && (
				<Row gutter={24} style={{ marginBottom: 24 }}>
					<Col xs={24} sm={12}>
						<Card size='small' title='Price Option 1 Profit'>
							<Row gutter={16}>
								<Col span={12}>
									<Statistic title='With Commission' value={profit1} prefix='€' valueStyle={{ color: profit1 >= 0 ? '#52c41a' : '#ff4d4f' }} />
								</Col>
								<Col span={12}>
									<Statistic
										title='Without Commission'
										value={profitNoCommission1}
										prefix='€'
										valueStyle={{ color: profitNoCommission1 >= 0 ? '#52c41a' : '#ff4d4f' }}
									/>
								</Col>
							</Row>
						</Card>
					</Col>
					<Col xs={24} sm={12}>
						<Card size='small' title='Price Option 2 Profit'>
							<Row gutter={16}>
								<Col span={12}>
									<Statistic title='With Commission' value={profit2} prefix='€' valueStyle={{ color: profit2 >= 0 ? '#52c41a' : '#ff4d4f' }} />
								</Col>
								<Col span={12}>
									<Statistic
										title='Without Commission'
										value={profitNoCommission2}
										prefix='€'
										valueStyle={{ color: profitNoCommission2 >= 0 ? '#52c41a' : '#ff4d4f' }}
									/>
								</Col>
							</Row>
						</Card>
					</Col>
				</Row>
			)}

			{/* Comparison Table */}
			<Card
				title={
					<Space>
						<span>Saved Presets Comparison</span>
						<Text type='secondary'>({presets.length} presets)</Text>
					</Space>
				}
				extra={
					<Button
						size='small'
						icon={<ReloadOutlined />}
						onClick={() => {
							fetchPresets();
							fetchSaleSettings();
						}}
						loading={isLoading}
					>
						Refresh
					</Button>
				}
			>
				{presets.length === 0 ? (
					<Alert
						message='No saved presets'
						description='Go to Mortgage Calculator and save configurations as presets to compare different scenarios'
						type='info'
						showIcon
					/>
				) : (
					<Table
						dataSource={presets}
						columns={comparisonColumns}
						rowKey='_id'
						size='small'
						loading={presetsLoading}
						scroll={{ x: 1600 }}
						pagination={false}
					/>
				)}
			</Card>
		</div>
	);
};
