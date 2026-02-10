import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  Form,
  InputNumber,
  Input,
  Switch,
  Checkbox,
  Row,
  Col,
  Statistic,
  Divider,
  Typography,
  Spin,
  Alert,
  Space,
  Tooltip,
  Button,
  Table,
  Collapse,
  message,
} from 'antd';
import {
  PercentageOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  SaveOutlined,
  CarOutlined,
  HomeOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { TextArea } = Input;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const BASE_MARGIN = 1.39; // Bank base margin
const ALTUM_LIMIT_STANDARD = 10000;
const ALTUM_LIMIT_ENERGOEFFECTIVE = 15000;
const MIN_DOWN_PAYMENT_PERCENT = 15;
const DEFAULT_LOAN_TERM = 25;

interface EuriborData {
  rate: number;
  lastUpdated: string;
  cached: boolean;
  warning?: string;
}

interface CalculationResult {
  monthlyPayment: number;
  totalInterest: number;
  totalRepaid: number;
  ltvRatio: number;
  requiredDownPayment: number;
  actualDownPayment: number;
  altumBenefit: number;
  loanAmount: number;
}

interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  remainingBalance: number;
}

// PMT formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  years: number
): number {
  if (principal <= 0 || annualRate <= 0 || years <= 0) return 0;
  
  const monthlyRate = annualRate / 100 / 12;
  const numPayments = years * 12;
  
  const payment =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
    (Math.pow(1 + monthlyRate, numPayments) - 1);
  
  return payment;
}

// Generate amortization schedule
function generateAmortizationSchedule(
  principal: number,
  annualRate: number,
  years: number
): AmortizationRow[] {
  if (principal <= 0 || annualRate <= 0 || years <= 0) return [];
  
  const monthlyRate = annualRate / 100 / 12;
  const numPayments = years * 12;
  const monthlyPayment = calculateMonthlyPayment(principal, annualRate, years);
  
  const schedule: AmortizationRow[] = [];
  let remainingBalance = principal;
  
  for (let month = 1; month <= numPayments; month++) {
    const interest = remainingBalance * monthlyRate;
    const principalPaid = monthlyPayment - interest;
    remainingBalance = Math.max(0, remainingBalance - principalPaid);
    
    schedule.push({
      month,
      payment: monthlyPayment,
      principal: principalPaid,
      interest,
      remainingBalance,
    });
  }
  
  return schedule;
}

export const MortgageCalculator = () => {
  // Price breakdown
  const [propertyValue, setPropertyValue] = useState<number>(200000);
  const [carSpaceValue, setCarSpaceValue] = useState<number>(0);
  const [storageValue, setStorageValue] = useState<number>(0);
  
  // Loan parameters
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(15);
  const [loanTermYears, setLoanTermYears] = useState<number>(DEFAULT_LOAN_TERM);
  const [bankMargin, setBankMargin] = useState<number | null>(null);
  const [altumEnabled, setAltumEnabled] = useState<boolean>(false);
  const [energoeffective, setEnergoeffective] = useState<boolean>(false);
  
  // Preset metadata
  const [presetTitle, setPresetTitle] = useState<string>('');
  const [presetDescription, setPresetDescription] = useState<string>('');
  
  // Euribor data
  const [euriborData, setEuriborData] = useState<EuriborData | null>(null);
  const [euriborLoading, setEuriborLoading] = useState<boolean>(true);
  const [euriborError, setEuriborError] = useState<string | null>(null);
  
  // Presets
  const [savingPreset, setSavingPreset] = useState<boolean>(false);

  // Total property price
  const propertyPrice = propertyValue + carSpaceValue + storageValue;

  // Fetch Euribor rate
  const fetchEuribor = async () => {
    setEuriborLoading(true);
    setEuriborError(null);
    
    try {
      const response = await fetch(`${API_URL}/api/settings/euribor`);
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch Euribor rate');
      }
      
      setEuriborData({
        rate: data.rate,
        lastUpdated: data.lastUpdated,
        cached: data.cached,
        warning: data.warning,
      });
      
      // Set default bank margin if not already set
      if (bankMargin === null) {
        setBankMargin(BASE_MARGIN + data.rate);
      }
    } catch (err) {
      setEuriborError(err instanceof Error ? err.message : 'Failed to fetch Euribor rate');
    } finally {
      setEuriborLoading(false);
    }
  };

  useEffect(() => {
    fetchEuribor();
  }, []);

  // Calculate results
  const calculation = useMemo((): CalculationResult | null => {
    if (!propertyPrice || !downPaymentPercent || !loanTermYears || bankMargin === null) {
      return null;
    }

    const requiredDownPayment = propertyPrice * (downPaymentPercent / 100);
    
    // ALTUM benefit calculation
    let altumBenefit = 0;
    if (altumEnabled) {
      const altumLimit = energoeffective ? ALTUM_LIMIT_ENERGOEFFECTIVE : ALTUM_LIMIT_STANDARD;
      const tenPercentOfPrice = propertyPrice * 0.1;
      altumBenefit = Math.min(tenPercentOfPrice, altumLimit);
    }
    
    const actualDownPayment = requiredDownPayment - altumBenefit;
    const loanAmount = propertyPrice - actualDownPayment;
    const ltvRatio = (loanAmount / propertyPrice) * 100;
    
    const monthlyPayment = calculateMonthlyPayment(loanAmount, bankMargin, loanTermYears);
    const totalRepaid = monthlyPayment * loanTermYears * 12;
    const totalInterest = totalRepaid - loanAmount;

    return {
      monthlyPayment,
      totalInterest,
      totalRepaid,
      ltvRatio,
      requiredDownPayment,
      actualDownPayment,
      altumBenefit,
      loanAmount,
    };
  }, [propertyPrice, downPaymentPercent, loanTermYears, bankMargin, altumEnabled, energoeffective]);

  // Amortization schedule
  const amortizationSchedule = useMemo(() => {
    if (!calculation || bankMargin === null) return [];
    return generateAmortizationSchedule(calculation.loanAmount, bankMargin, loanTermYears);
  }, [calculation, bankMargin, loanTermYears]);

  // Save preset
  const savePreset = async () => {
    if (!calculation || bankMargin === null) {
      message.error('Please fill in all required fields');
      return;
    }

    setSavingPreset(true);
    try {
      const response = await fetch(`${API_URL}/api/presets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: presetTitle || undefined,
          description: presetDescription || undefined,
          propertyPrice,
          propertyValue,
          carSpaceValue,
          storageValue,
          downPaymentPercent,
          loanTermYears,
          interestRate: bankMargin,
          altumEnabled,
          energoeffective,
          loanAmount: calculation.loanAmount,
          monthlyPayment: calculation.monthlyPayment,
          totalInterest: calculation.totalInterest,
          totalRepaid: calculation.totalRepaid,
          ltvRatio: calculation.ltvRatio,
          actualDownPayment: calculation.actualDownPayment,
          altumBenefit: calculation.altumBenefit,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        message.success('Preset saved successfully');
        setPresetTitle('');
        setPresetDescription('');
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Failed to save preset');
    } finally {
      setSavingPreset(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-EU', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  // Amortization table columns
  const amortizationColumns: ColumnsType<AmortizationRow> = [
    {
      title: 'Month',
      dataIndex: 'month',
      key: 'month',
      width: 80,
    },
    {
      title: 'Payment',
      dataIndex: 'payment',
      key: 'payment',
      render: (val) => formatCurrency(val),
    },
    {
      title: 'Principal',
      dataIndex: 'principal',
      key: 'principal',
      render: (val) => formatCurrency(val),
    },
    {
      title: 'Interest',
      dataIndex: 'interest',
      key: 'interest',
      render: (val) => formatCurrency(val),
    },
    {
      title: 'Remaining Balance',
      dataIndex: 'remainingBalance',
      key: 'remainingBalance',
      render: (val) => formatCurrency(val),
    },
  ];

  return (
    <div>
      {/* Euribor Info Banner */}
      <Card size="small" style={{ marginBottom: 24, background: '#f6ffed', borderColor: '#b7eb8f' }}>
        <Row align="middle" justify="space-between">
          <Col>
            {euriborLoading ? (
              <Space>
                <Spin size="small" />
                <Text>Loading Euribor rate...</Text>
              </Space>
            ) : euriborError ? (
              <Text type="danger">{euriborError}</Text>
            ) : euriborData ? (
              <Space size="large">
                <Text>
                  <strong>Euribor 6-month:</strong> {formatPercent(euriborData.rate)}
                </Text>
                <Text type="secondary">
                  Last updated: {new Date(euriborData.lastUpdated).toLocaleDateString()}
                </Text>
                <Text>
                  <strong>Base rate:</strong> {formatPercent(BASE_MARGIN)} + {formatPercent(euriborData.rate)} = {formatPercent(BASE_MARGIN + euriborData.rate)}
                </Text>
                {euriborData.warning && (
                  <Tooltip title={euriborData.warning}>
                    <InfoCircleOutlined style={{ color: '#faad14' }} />
                  </Tooltip>
                )}
              </Space>
            ) : null}
          </Col>
          <Col>
            <Button
              size="small"
              icon={<ReloadOutlined />}
              onClick={fetchEuribor}
              loading={euriborLoading}
            >
              Refresh Rate
            </Button>
          </Col>
        </Row>
      </Card>

      <Row gutter={24}>
        {/* Input Form */}
        <Col xs={24} lg={10}>
          <Card title="Loan Parameters" bordered={false}>
            <Form layout="vertical">
              {/* Price Breakdown */}
              <Title level={5} style={{ marginBottom: 16 }}>
                <HomeOutlined /> Property Price Breakdown
              </Title>
              
              <Form.Item
                label="Property Value"
                tooltip="Main property/apartment value"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={10000}
                  max={10000000}
                  step={1000}
                  value={propertyValue}
                  onChange={(val) => setPropertyValue(val || 0)}
                  formatter={(value) => `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value?.replace(/€\s?|(,*)/g, '') as unknown as number}
                  prefix={<HomeOutlined />}
                />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label={<><CarOutlined /> Car Space</>}
                    tooltip="Parking space value (optional)"
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={0}
                      max={100000}
                      step={500}
                      value={carSpaceValue}
                      onChange={(val) => setCarSpaceValue(val || 0)}
                      formatter={(value) => `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value?.replace(/€\s?|(,*)/g, '') as unknown as number}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label={<><InboxOutlined /> Storage</>}
                    tooltip="Storage unit value (optional)"
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={0}
                      max={50000}
                      step={500}
                      value={storageValue}
                      onChange={(val) => setStorageValue(val || 0)}
                      formatter={(value) => `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value?.replace(/€\s?|(,*)/g, '') as unknown as number}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Card size="small" style={{ marginBottom: 16, background: '#fafafa' }}>
                <Row justify="space-between">
                  <Text strong>Total Property Price:</Text>
                  <Text strong style={{ color: '#1677ff', fontSize: 18 }}>
                    {formatCurrency(propertyPrice)}
                  </Text>
                </Row>
              </Card>

              <Divider />

              <Form.Item
                label="Down Payment"
                tooltip={`Minimum ${MIN_DOWN_PAYMENT_PERCENT}% required`}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={MIN_DOWN_PAYMENT_PERCENT}
                  max={90}
                  step={1}
                  value={downPaymentPercent}
                  onChange={(val) => setDownPaymentPercent(val || MIN_DOWN_PAYMENT_PERCENT)}
                  formatter={(value) => `${value}%`}
                  parser={(value) => value?.replace('%', '') as unknown as number}
                  suffix={<PercentageOutlined />}
                />
                {propertyPrice > 0 && (
                  <Text type="secondary" style={{ marginTop: 4, display: 'block' }}>
                    = {formatCurrency(propertyPrice * (downPaymentPercent / 100))}
                  </Text>
                )}
              </Form.Item>

              <Form.Item
                label="Loan Term (Years)"
                tooltip="Duration of the mortgage"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={5}
                  max={30}
                  step={1}
                  value={loanTermYears}
                  onChange={(val) => setLoanTermYears(val || DEFAULT_LOAN_TERM)}
                  formatter={(value) => `${value} years`}
                  parser={(value) => value?.replace(' years', '') as unknown as number}
                />
              </Form.Item>

              <Form.Item
                label="Interest Rate"
                tooltip="Annual interest rate (Bank margin + Euribor)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={0.1}
                  max={20}
                  step={0.01}
                  precision={2}
                  value={bankMargin}
                  onChange={(val) => setBankMargin(val)}
                  formatter={(value) => `${value}%`}
                  parser={(value) => value?.replace('%', '') as unknown as number}
                  suffix={<PercentageOutlined />}
                />
              </Form.Item>

              <Divider />

              <Form.Item
                label={
                  <Space>
                    <span>ALTUM Support</span>
                    <Tooltip title="State program that reduces the required down payment by up to 10% of property value (max €10,000)">
                      <InfoCircleOutlined />
                    </Tooltip>
                  </Space>
                }
              >
                <Switch
                  checked={altumEnabled}
                  onChange={(checked) => {
                    setAltumEnabled(checked);
                    if (!checked) setEnergoeffective(false);
                  }}
                  checkedChildren="ON"
                  unCheckedChildren="OFF"
                />
              </Form.Item>

              {altumEnabled && (
                <Form.Item
                  label={
                    <Space>
                      <span>Energoeffective Property</span>
                      <Tooltip title="For energy-efficient properties, ALTUM limit is raised to €15,000">
                        <InfoCircleOutlined />
                      </Tooltip>
                    </Space>
                  }
                >
                  <Checkbox
                    checked={energoeffective}
                    onChange={(e) => setEnergoeffective(e.target.checked)}
                  >
                    Eligible for increased ALTUM limit (€15,000)
                  </Checkbox>
                </Form.Item>
              )}

              <Divider />

              {/* Save Preset Section */}
              <Title level={5} style={{ marginBottom: 16 }}>
                <SaveOutlined /> Save as Preset
              </Title>

              <Form.Item label="Title (optional)">
                <Input
                  placeholder="e.g., Dream Apartment"
                  value={presetTitle}
                  onChange={(e) => setPresetTitle(e.target.value)}
                />
              </Form.Item>

              <Form.Item label="Description (optional)">
                <TextArea
                  placeholder="Add notes about this configuration..."
                  rows={2}
                  value={presetDescription}
                  onChange={(e) => setPresetDescription(e.target.value)}
                />
              </Form.Item>

              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={savePreset}
                loading={savingPreset}
                disabled={!calculation}
                block
              >
                Save Preset
              </Button>
            </Form>
          </Card>
        </Col>

        {/* Results */}
        <Col xs={24} lg={14}>
          {calculation ? (
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              {/* Main Results */}
              <Card
                title="Monthly Payment"
                bordered={false}
                style={{ background: '#e6f4ff', borderColor: '#91caff' }}
              >
                <Statistic
                  value={calculation.monthlyPayment}
                  precision={2}
                  prefix="€"
                  valueStyle={{ fontSize: 42, color: '#1677ff', fontWeight: 'bold' }}
                />
              </Card>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Card bordered={false}>
                    <Statistic
                      title="Loan Amount"
                      value={calculation.loanAmount}
                      precision={2}
                      prefix="€"
                      valueStyle={{ color: '#1677ff' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12}>
                  <Card bordered={false}>
                    <Statistic
                      title="LTV Ratio"
                      value={calculation.ltvRatio}
                      precision={1}
                      suffix="%"
                      valueStyle={{ color: calculation.ltvRatio > 80 ? '#ff4d4f' : '#52c41a' }}
                    />
                  </Card>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Card bordered={false}>
                    <Statistic
                      title="Total Interest Paid"
                      value={calculation.totalInterest}
                      precision={2}
                      prefix="€"
                      valueStyle={{ color: '#fa8c16' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12}>
                  <Card bordered={false}>
                    <Statistic
                      title="Total Amount Repaid"
                      value={calculation.totalRepaid}
                      precision={2}
                      prefix="€"
                    />
                  </Card>
                </Col>
              </Row>

              {/* Own Contribution Section */}
              <Card title="Own Contribution" bordered={false}>
                <Row gutter={16}>
                  <Col xs={24} sm={altumEnabled ? 8 : 12}>
                    <Statistic
                      title="Required Down Payment"
                      value={calculation.requiredDownPayment}
                      precision={2}
                      prefix="€"
                      suffix={
                        <Text type="secondary" style={{ fontSize: 14 }}>
                          ({downPaymentPercent}%)
                        </Text>
                      }
                    />
                  </Col>
                  
                  {altumEnabled && (
                    <>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="ALTUM Benefit"
                          value={calculation.altumBenefit}
                          precision={2}
                          prefix="-€"
                          valueStyle={{ color: '#52c41a' }}
                          suffix={
                            energoeffective ? (
                              <Tooltip title="Energoeffective limit applied">
                                <Text type="success" style={{ fontSize: 12 }}>
                                  (max €15k)
                                </Text>
                              </Tooltip>
                            ) : (
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                (max €10k)
                              </Text>
                            )
                          }
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Your Actual Payment"
                          value={calculation.actualDownPayment}
                          precision={2}
                          prefix="€"
                          valueStyle={{ color: '#1677ff', fontWeight: 'bold' }}
                        />
                      </Col>
                    </>
                  )}

                  {!altumEnabled && (
                    <Col xs={24} sm={12}>
                      <Alert
                        message="ALTUM Available"
                        description={`Enable ALTUM to reduce your down payment by up to €${energoeffective ? '15,000' : '10,000'}`}
                        type="info"
                        showIcon
                      />
                    </Col>
                  )}
                </Row>
              </Card>

              {/* Summary */}
              <Card size="small" style={{ background: '#fafafa' }}>
                <Title level={5} style={{ marginBottom: 12 }}>Summary</Title>
                <Row gutter={[16, 8]}>
                  <Col span={12}><Text type="secondary">Property Value:</Text></Col>
                  <Col span={12} style={{ textAlign: 'right' }}><Text strong>{formatCurrency(propertyValue)}</Text></Col>
                  
                  {carSpaceValue > 0 && (
                    <>
                      <Col span={12}><Text type="secondary">Car Space:</Text></Col>
                      <Col span={12} style={{ textAlign: 'right' }}><Text>{formatCurrency(carSpaceValue)}</Text></Col>
                    </>
                  )}
                  
                  {storageValue > 0 && (
                    <>
                      <Col span={12}><Text type="secondary">Storage:</Text></Col>
                      <Col span={12} style={{ textAlign: 'right' }}><Text>{formatCurrency(storageValue)}</Text></Col>
                    </>
                  )}
                  
                  <Col span={12}><Text type="secondary">Total Price:</Text></Col>
                  <Col span={12} style={{ textAlign: 'right' }}><Text strong>{formatCurrency(propertyPrice)}</Text></Col>
                  
                  <Divider style={{ margin: '8px 0' }} />
                  
                  <Col span={12}><Text type="secondary">Your Down Payment:</Text></Col>
                  <Col span={12} style={{ textAlign: 'right' }}><Text strong>{formatCurrency(calculation.actualDownPayment)}</Text></Col>
                  
                  {altumEnabled && (
                    <>
                      <Col span={12}><Text type="secondary">ALTUM Contribution:</Text></Col>
                      <Col span={12} style={{ textAlign: 'right' }}><Text strong style={{ color: '#52c41a' }}>{formatCurrency(calculation.altumBenefit)}</Text></Col>
                    </>
                  )}
                  
                  <Col span={12}><Text type="secondary">Loan Amount:</Text></Col>
                  <Col span={12} style={{ textAlign: 'right' }}><Text strong>{formatCurrency(calculation.loanAmount)}</Text></Col>
                  
                  <Col span={12}><Text type="secondary">Interest Rate:</Text></Col>
                  <Col span={12} style={{ textAlign: 'right' }}><Text strong>{bankMargin?.toFixed(2)}%</Text></Col>
                  
                  <Col span={12}><Text type="secondary">Loan Term:</Text></Col>
                  <Col span={12} style={{ textAlign: 'right' }}><Text strong>{loanTermYears} years ({loanTermYears * 12} payments)</Text></Col>
                </Row>
              </Card>

              {/* Amortization Schedule */}
              <Collapse
                items={[
                  {
                    key: 'amortization',
                    label: (
                      <Space>
                        <span>Amortization Schedule</span>
                        <Text type="secondary">({loanTermYears * 12} monthly payments)</Text>
                      </Space>
                    ),
                    children: (
                      <Table
                        dataSource={amortizationSchedule}
                        columns={amortizationColumns}
                        rowKey="month"
                        size="small"
                        pagination={{
                          pageSize: 12,
                          showSizeChanger: true,
                          pageSizeOptions: ['12', '24', '60', '120', String(loanTermYears * 12)],
                          showTotal: (total) => `Total ${total} payments`,
                        }}
                        scroll={{ x: 600 }}
                      />
                    ),
                  },
                ]}
              />
            </Space>
          ) : (
            <Card bordered={false}>
              <Alert
                message="Enter loan parameters"
                description="Fill in the loan details on the left to see calculation results"
                type="info"
                showIcon
              />
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
};
