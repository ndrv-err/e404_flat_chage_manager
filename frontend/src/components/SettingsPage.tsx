import { useState, useEffect } from 'react';
import {
  Card,
  Form,
  InputNumber,
  Button,
  Row,
  Col,
  Typography,
  Spin,
  Alert,
  Space,
  message,
  Divider,
} from 'antd';
import {
  SaveOutlined,
  DollarOutlined,
  PercentageOutlined,
  BankOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface SaleSettings {
  sale_price_1?: { value: number; lastUpdated: string };
  sale_price_2?: { value: number; lastUpdated: string };
  realtor_commission_percent?: { value: number; lastUpdated: string };
  existing_loan_amount?: { value: number; lastUpdated: string };
}

export const SettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // Form values
  const [salePrice1, setSalePrice1] = useState<number>(0);
  const [salePrice2, setSalePrice2] = useState<number>(0);
  const [realtorCommission, setRealtorCommission] = useState<number>(3);
  const [existingLoan, setExistingLoan] = useState<number>(0);

  // Fetch settings on mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/settings/sale`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch settings');
      }

      const settings: SaleSettings = data.settings;

      if (settings.sale_price_1) {
        setSalePrice1(settings.sale_price_1.value);
      }
      if (settings.sale_price_2) {
        setSalePrice2(settings.sale_price_2.value);
      }
      if (settings.realtor_commission_percent) {
        setRealtorCommission(settings.realtor_commission_percent.value);
      }
      if (settings.existing_loan_amount) {
        setExistingLoan(settings.existing_loan_amount.value);
      }

      // Find most recent update
      const dates = Object.values(settings)
        .filter((s) => s?.lastUpdated)
        .map((s) => new Date(s!.lastUpdated));
      if (dates.length > 0) {
        const mostRecent = new Date(Math.max(...dates.map((d) => d.getTime())));
        setLastUpdated(mostRecent.toLocaleString());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/api/settings/sale`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salePrice1,
          salePrice2,
          realtorCommissionPercent: realtorCommission,
          existingLoanAmount: existingLoan,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to save settings');
      }

      message.success('Settings saved successfully');
      setLastUpdated(new Date().toLocaleString());
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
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

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
        <p style={{ marginTop: 16 }}>Loading settings...</p>
      </div>
    );
  }

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Card
        title={
          <Space>
            <DollarOutlined />
            <span>Flat Sale Settings</span>
          </Space>
        }
        extra={
          lastUpdated && (
            <Text type="secondary">Last updated: {lastUpdated}</Text>
          )
        }
      >
        <Form layout="vertical">
          <Title level={5} style={{ marginBottom: 16 }}>
            <DollarOutlined /> Sales Price Options
          </Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            Enter two sales price options for comparison (e.g., optimistic and conservative estimates)
          </Text>

          <Row gutter={24}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Sales Price Option 1"
                tooltip="First sales price estimate (e.g., optimistic)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={0}
                  max={10000000}
                  step={1000}
                  value={salePrice1}
                  onChange={(val) => setSalePrice1(val || 0)}
                  formatter={(value) =>
                    `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) =>
                    value?.replace(/€\s?|(,*)/g, '') as unknown as number
                  }
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Sales Price Option 2"
                tooltip="Second sales price estimate (e.g., conservative)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={0}
                  max={10000000}
                  step={1000}
                  value={salePrice2}
                  onChange={(val) => setSalePrice2(val || 0)}
                  formatter={(value) =>
                    `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) =>
                    value?.replace(/€\s?|(,*)/g, '') as unknown as number
                  }
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Title level={5} style={{ marginBottom: 16 }}>
            <PercentageOutlined /> Realtor Commission
          </Title>

          <Row gutter={24}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Commission Percentage"
                tooltip="Realtor commission as a percentage of the sales price"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={0}
                  max={20}
                  step={0.5}
                  precision={2}
                  value={realtorCommission}
                  onChange={(val) => setRealtorCommission(val || 0)}
                  formatter={(value) => `${value}%`}
                  parser={(value) =>
                    value?.replace('%', '') as unknown as number
                  }
                  suffix={<PercentageOutlined />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Card size="small" style={{ background: '#fafafa', marginTop: 30 }}>
                <Space direction="vertical" size={0}>
                  <Text type="secondary">Commission for Price 1:</Text>
                  <Text strong>{formatCurrency(salePrice1 * (realtorCommission / 100))}</Text>
                  <Text type="secondary" style={{ marginTop: 8 }}>Commission for Price 2:</Text>
                  <Text strong>{formatCurrency(salePrice2 * (realtorCommission / 100))}</Text>
                </Space>
              </Card>
            </Col>
          </Row>

          <Divider />

          <Title level={5} style={{ marginBottom: 16 }}>
            <BankOutlined /> Existing Loan
          </Title>

          <Row gutter={24}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Existing Loan Amount"
                tooltip="Current loan amount that needs to be paid off from the sale"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={0}
                  max={10000000}
                  step={1000}
                  value={existingLoan}
                  onChange={(val) => setExistingLoan(val || 0)}
                  formatter={(value) =>
                    `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) =>
                    value?.replace(/€\s?|(,*)/g, '') as unknown as number
                  }
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          {/* Preview calculations */}
          <Card size="small" style={{ background: '#e6f4ff', marginBottom: 24 }}>
            <Title level={5} style={{ marginBottom: 12 }}>Profit Preview</Title>
            <Row gutter={[24, 16]}>
              <Col xs={24} sm={12}>
                <Text type="secondary">Profit (Price 1):</Text>
                <br />
                <Text strong style={{ fontSize: 18, color: '#52c41a' }}>
                  {formatCurrency(salePrice1 - existingLoan - salePrice1 * (realtorCommission / 100))}
                </Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Without commission: {formatCurrency(salePrice1 - existingLoan)}
                </Text>
              </Col>
              <Col xs={24} sm={12}>
                <Text type="secondary">Profit (Price 2):</Text>
                <br />
                <Text strong style={{ fontSize: 18, color: '#52c41a' }}>
                  {formatCurrency(salePrice2 - existingLoan - salePrice2 * (realtorCommission / 100))}
                </Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Without commission: {formatCurrency(salePrice2 - existingLoan)}
                </Text>
              </Col>
            </Row>
          </Card>

          <Button
            type="primary"
            size="large"
            icon={<SaveOutlined />}
            onClick={saveSettings}
            loading={saving}
            block
          >
            Save Settings
          </Button>
        </Form>
      </Card>
    </div>
  );
};
