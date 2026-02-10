import { Menu } from 'antd';
import { HomeOutlined, CalculatorOutlined, SettingOutlined, TableOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import type { MenuProps } from 'antd';

const menuItems: MenuProps['items'] = [
  {
    key: '/',
    icon: <HomeOutlined />,
    label: 'Dashboard',
  },
  {
    key: '/mortgage',
    icon: <CalculatorOutlined />,
    label: 'Mortgage Calc',
  },
  {
    key: '/comparison',
    icon: <TableOutlined />,
    label: 'Comparison',
  },
  {
    key: '/settings',
    icon: <SettingOutlined />,
    label: 'Settings',
  },
];

export const SideMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    navigate(e.key);
  };

  return (
    <Menu
      mode="inline"
      selectedKeys={[location.pathname]}
      style={{ height: '100%', borderRight: 0 }}
      items={menuItems}
      onClick={handleMenuClick}
    />
  );
};

