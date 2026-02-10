import { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Layout, Typography, Spin, Alert, Button, message } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { SideMenu } from './components/SideMenu';
import { BuildingSelector } from './components/BuildingSelector';
import { DataOverview } from './components/DataOverview';
import { Charts } from './components/Charts';
import { FlatsTable } from './components/FlatsTable';
import { MortgageCalculator } from './components/MortgageCalculator';
import { SettingsPage } from './components/SettingsPage';
import { ComparisonPage } from './components/ComparisonPage';
import { useFlatsData, reloadFlatsFromJson } from './hooks/useFlatsData';
import { useFlatsStore } from './store/useFlatsStore';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

// Dashboard component (original content)
function Dashboard() {
  useFlatsData();
  const { isLoading, error, triggerReload } = useFlatsStore();
  const [reloading, setReloading] = useState(false);

  const handleReload = async () => {
    setReloading(true);
    try {
      const result = await reloadFlatsFromJson();
      message.success(result.message || 'Data reloaded successfully');
      triggerReload();
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Failed to reload data');
    } finally {
      setReloading(false);
    }
  };

  return (
    <>
      <Header
        style={{
          background: '#fff',
          padding: '0 24px',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          Apartment Sales Analytics
        </Title>
        <Button
          type="primary"
          icon={<ReloadOutlined spin={reloading} />}
          onClick={handleReload}
          loading={reloading}
          disabled={isLoading}
        >
          Reload Data
        </Button>
      </Header>

      <Content
        style={{
          margin: 24,
          padding: 24,
          background: '#fff',
          borderRadius: 8,
          minHeight: 'calc(100vh - 112px)',
        }}
      >
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <Spin size="large" />
            <p style={{ marginTop: 16 }}>Loading data...</p>
          </div>
        ) : error ? (
          <Alert message="Error" description={error} type="error" showIcon />
        ) : (
          <>
            <BuildingSelector />
            <DataOverview />
            <Charts />
            <FlatsTable />
          </>
        )}
      </Content>
    </>
  );
}

// Page titles for routes
const pageTitles: Record<string, string> = {
  '/': 'Apartment Sales Analytics',
  '/mortgage': 'Mortgage Calculator',
  '/settings': 'Settings',
  '/comparison': 'Preset Comparison',
};

function App() {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Flats Dashboard';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={220}
        theme="light"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          borderRight: '1px solid #f0f0f0',
        }}
      >
        <div className="logo">
          <Title level={4} style={{ margin: '16px', color: '#1677ff' }}>
            Flats Dashboard
          </Title>
        </div>
        <SideMenu />
      </Sider>

      <Layout style={{ marginLeft: 220 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/mortgage"
            element={
              <>
                <Header
                  style={{
                    background: '#fff',
                    padding: '0 24px',
                    borderBottom: '1px solid #f0f0f0',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Title level={3} style={{ margin: 0 }}>
                    {pageTitle}
                  </Title>
                </Header>
                <Content
                  style={{
                    margin: 24,
                    padding: 24,
                    background: '#fff',
                    borderRadius: 8,
                    minHeight: 'calc(100vh - 112px)',
                  }}
                >
                  <MortgageCalculator />
                </Content>
              </>
            }
          />
          <Route
            path="/comparison"
            element={
              <>
                <Header
                  style={{
                    background: '#fff',
                    padding: '0 24px',
                    borderBottom: '1px solid #f0f0f0',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Title level={3} style={{ margin: 0 }}>
                    {pageTitle}
                  </Title>
                </Header>
                <Content
                  style={{
                    margin: 24,
                    padding: 24,
                    background: '#fff',
                    borderRadius: 8,
                    minHeight: 'calc(100vh - 112px)',
                  }}
                >
                  <ComparisonPage />
                </Content>
              </>
            }
          />
          <Route
            path="/settings"
            element={
              <>
                <Header
                  style={{
                    background: '#fff',
                    padding: '0 24px',
                    borderBottom: '1px solid #f0f0f0',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Title level={3} style={{ margin: 0 }}>
                    {pageTitle}
                  </Title>
                </Header>
                <Content
                  style={{
                    margin: 24,
                    padding: 24,
                    background: '#fff',
                    borderRadius: 8,
                    minHeight: 'calc(100vh - 112px)',
                  }}
                >
                  <SettingsPage />
                </Content>
              </>
            }
          />
        </Routes>
      </Layout>
    </Layout>
  );
}

export default App;
