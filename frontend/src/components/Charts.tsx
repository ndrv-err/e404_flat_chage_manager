import { Card, Row, Col, Empty, Progress, Tooltip } from 'antd';
import { Line } from '@ant-design/charts';
import { useFilteredFlats } from '../store/useFlatsStore';
import { useMemo } from 'react';
import { formatPrice } from '../utils/formatters';

export const Charts = () => {
  const filteredFlats = useFilteredFlats();
  
  // Rooms distribution
  const roomsData = useMemo(() => {
    const roomCounts: Record<number, number> = {};
    filteredFlats.forEach(f => {
      roomCounts[f.rooms] = (roomCounts[f.rooms] || 0) + 1;
    });
    const total = filteredFlats.length;
    const colors = ['#1677ff', '#52c41a', '#faad14', '#ff4d4f', '#722ed1', '#13c2c2'];
    return Object.entries(roomCounts)
      .map(([rooms, count], idx) => ({
        rooms: parseInt(rooms),
        count,
        percent: Math.round((count / total) * 100),
        color: colors[idx % colors.length],
      }))
      .sort((a, b) => a.rooms - b.rooms);
  }, [filteredFlats]);
  
  // Floor distribution
  const floorData = useMemo(() => {
    const floorCounts: Record<number, number> = {};
    filteredFlats.forEach(f => {
      if (f.floorCurrent > 0) {
        floorCounts[f.floorCurrent] = (floorCounts[f.floorCurrent] || 0) + 1;
      }
    });
    const maxCount = Math.max(...Object.values(floorCounts), 1);
    return Object.entries(floorCounts)
      .map(([floor, count]) => ({
        floor: parseInt(floor),
        count,
        percent: Math.round((count / maxCount) * 100),
      }))
      .sort((a, b) => a.floor - b.floor);
  }, [filteredFlats]);
  
  // Price ranges
  const priceData = useMemo(() => {
    const ranges = [
      { label: '< 150k', min: 0, max: 150000 },
      { label: '150-180k', min: 150000, max: 180000 },
      { label: '180-200k', min: 180000, max: 200000 },
      { label: '200-250k', min: 200000, max: 250000 },
      { label: '250-300k', min: 250000, max: 300000 },
      { label: '> 300k', min: 300000, max: Infinity },
    ];
    
    const counts = ranges.map(range => ({
      ...range,
      count: filteredFlats.filter(f => f.priceNum >= range.min && f.priceNum < range.max).length,
    }));
    
    const maxCount = Math.max(...counts.map(c => c.count), 1);
    return counts.map(c => ({
      ...c,
      percent: Math.round((c.count / maxCount) * 100),
    }));
  }, [filteredFlats]);
  
  // Building distribution
  const buildingData = useMemo(() => {
    const buildingCounts: Record<string, number> = {};
    filteredFlats.forEach(f => {
      buildingCounts[f.building] = (buildingCounts[f.building] || 0) + 1;
    });
    const maxCount = Math.max(...Object.values(buildingCounts), 1);
    return Object.entries(buildingCounts)
      .map(([building, count]) => ({
        building,
        count,
        percent: Math.round((count / maxCount) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [filteredFlats]);
  
  // Average price by year and room count
  const priceByYearAndRooms = useMemo(() => {
    const grouped: Record<string, { total: number; count: number }> = {};
    
    filteredFlats.forEach(f => {
      const year = f.dateObj.getFullYear();
      const roomLabel = f.rooms >= 4 ? '4+ rooms' : `${f.rooms} rooms`;
      const key = `${year}-${roomLabel}`;
      
      if (!grouped[key]) {
        grouped[key] = { total: 0, count: 0 };
      }
      grouped[key].total += f.priceNum;
      grouped[key].count += 1;
    });
    
    return Object.entries(grouped)
      .map(([key, data]) => {
        const [year, rooms] = key.split('-');
        return {
          year,
          rooms,
          avgPrice: Math.round(data.total / data.count),
        };
      })
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));
  }, [filteredFlats]);
  
  // Average price by year and floor
  const priceByYearAndFloor = useMemo(() => {
    const grouped: Record<string, { total: number; count: number }> = {};
    
    filteredFlats.forEach(f => {
      if (f.floorCurrent <= 0) return;
      const year = f.dateObj.getFullYear();
      const floorLabel = `Floor ${f.floorCurrent}`;
      const key = `${year}-${floorLabel}`;
      
      if (!grouped[key]) {
        grouped[key] = { total: 0, count: 0 };
      }
      grouped[key].total += f.priceNum;
      grouped[key].count += 1;
    });
    
    return Object.entries(grouped)
      .map(([key, data]) => {
        const [year, floor] = key.split('-');
        return {
          year,
          floor,
          avgPrice: Math.round(data.total / data.count),
        };
      })
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));
  }, [filteredFlats]);
  
  if (filteredFlats.length === 0) {
    return (
      <Card style={{ marginBottom: 24 }}>
        <Empty description="No data to display charts" />
      </Card>
    );
  }
  
  return (
    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
      {/* Rooms Distribution */}
      <Col xs={24} lg={6}>
        <Card title="Rooms Distribution" size="small">
          {roomsData.map(item => (
            <div key={item.rooms} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span>{item.rooms} rooms</span>
                <span style={{ color: '#888' }}>{item.count} ({item.percent}%)</span>
              </div>
              <Progress 
                percent={item.percent} 
                showInfo={false} 
                strokeColor={item.color}
                size="small"
              />
            </div>
          ))}
        </Card>
      </Col>
      
      {/* Floor Distribution */}
      <Col xs={24} lg={6}>
        <Card title="Sales by Floor" size="small">
          <div style={{ display: 'flex', alignItems: 'flex-end', height: 150, gap: 4 }}>
            {floorData.map(item => (
              <Tooltip key={item.floor} title={`Floor ${item.floor}: ${item.count} sales`}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                  <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end' }}>
                    <div 
                      style={{ 
                        width: '100%', 
                        height: `${item.percent}%`, 
                        minHeight: 4,
                        background: '#1677ff',
                        borderRadius: '4px 4px 0 0',
                      }} 
                    />
                  </div>
                  <span style={{ fontSize: 10, marginTop: 4 }}>{item.floor}</span>
                </div>
              </Tooltip>
            ))}
          </div>
        </Card>
      </Col>
      
      {/* Price Distribution */}
      <Col xs={24} lg={6}>
        <Card title="Price Distribution" size="small">
          {priceData.map(item => (
            <div key={item.label} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 12 }}>{item.label}</span>
                <span style={{ color: '#888', fontSize: 12 }}>{item.count}</span>
              </div>
              <Progress 
                percent={item.percent} 
                showInfo={false} 
                strokeColor="#52c41a"
                size="small"
              />
            </div>
          ))}
        </Card>
      </Col>
      
      {/* Building Distribution */}
      <Col xs={24} lg={6}>
        <Card title="Sales by Building" size="small">
          {buildingData.slice(0, 6).map(item => (
            <div key={item.building} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 120 }}>
                  {item.building}
                </span>
                <span style={{ color: '#888', fontSize: 12 }}>{item.count}</span>
              </div>
              <Progress 
                percent={item.percent} 
                showInfo={false} 
                strokeColor="#722ed1"
                size="small"
              />
            </div>
          ))}
        </Card>
      </Col>
      
      {/* Price Trend by Room Count */}
      <Col xs={24} lg={12}>
        <Card title="Avg Price Trend by Room Count" size="small">
          {priceByYearAndRooms.length > 0 ? (
            <Line
              data={priceByYearAndRooms}
              xField="year"
              yField="avgPrice"
              seriesField="rooms"
              height={250}
              yAxis={{
                label: {
                  formatter: (v: string) => `${formatPrice(parseInt(v))} €`,
                },
              }}
              tooltip={{
                formatter: (datum: { rooms: string; avgPrice: number }) => ({
                  name: datum.rooms,
                  value: `${formatPrice(datum.avgPrice)} €`,
                }),
              }}
              legend={{ position: 'top' }}
              smooth
              point={{ size: 3 }}
            />
          ) : (
            <Empty description="No data for price trends" />
          )}
        </Card>
      </Col>
      
      {/* Price Trend by Floor */}
      <Col xs={24} lg={12}>
        <Card title="Avg Price Trend by Floor" size="small">
          {priceByYearAndFloor.length > 0 ? (
            <Line
              data={priceByYearAndFloor}
              xField="year"
              yField="avgPrice"
              seriesField="floor"
              height={250}
              yAxis={{
                label: {
                  formatter: (v: string) => `${formatPrice(parseInt(v))} €`,
                },
              }}
              tooltip={{
                formatter: (datum: { floor: string; avgPrice: number }) => ({
                  name: datum.floor,
                  value: `${formatPrice(datum.avgPrice)} €`,
                }),
              }}
              legend={{ position: 'top' }}
              smooth
              point={{ size: 3 }}
            />
          ) : (
            <Empty description="No data for price trends" />
          )}
        </Card>
      </Col>
    </Row>
  );
};
