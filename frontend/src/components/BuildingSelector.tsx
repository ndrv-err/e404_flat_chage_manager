import { Select, Space, Button } from 'antd';
import { useFlatsStore } from '../store/useFlatsStore';

export const BuildingSelector = () => {
  const { buildings, selectedBuildings, setSelectedBuildings } = useFlatsStore();
  
  const options = buildings.map((b) => ({
    label: b.name,
    value: b.name,
  }));
  
  const handleSelectAll = () => {
    setSelectedBuildings(buildings.map(b => b.name));
  };
  
  const handleClearAll = () => {
    setSelectedBuildings([]);
  };
  
  return (
    <Space wrap style={{ marginBottom: 16 }}>
      <span style={{ fontWeight: 500 }}>Buildings:</span>
      <Select
        mode="multiple"
        allowClear
        style={{ minWidth: 400 }}
        placeholder="Select buildings..."
        value={selectedBuildings}
        onChange={setSelectedBuildings}
        options={options}
        maxTagCount="responsive"
      />
      <Button size="small" onClick={handleSelectAll}>
        Select All
      </Button>
      <Button size="small" onClick={handleClearAll}>
        Clear
      </Button>
    </Space>
  );
};

