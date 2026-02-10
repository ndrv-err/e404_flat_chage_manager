import { Table, Tag, InputNumber, Space, Button, DatePicker } from 'antd';
import type { ColumnsType, TableProps } from 'antd/es/table';
import type { FilterDropdownProps } from 'antd/es/table/interface';
import { useFilteredFlats, useFlatsStore } from '../store/useFlatsStore';
import { formatPrice } from '../utils/formatters';
import type { ParsedFlat } from '../types/flat';
import { useMemo } from 'react';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export const FlatsTable = () => {
  const filteredFlats = useFilteredFlats();
  const { filters, setFilter, resetFilters } = useFlatsStore();
  
  // Get unique values for filters
  const uniqueValues = useMemo(() => {
    const rooms = [...new Set(filteredFlats.map(f => f.rooms))].sort((a, b) => a - b);
    const floors = [...new Set(filteredFlats.map(f => f.floorCurrent))].filter(f => f > 0).sort((a, b) => a - b);
    const years = [...new Set(filteredFlats.map(f => f.year))].sort((a, b) => b - a);
    const buildings = [...new Set(filteredFlats.map(f => f.building))].sort();
    
    return { rooms, floors, years, buildings };
  }, [filteredFlats]);
  
  const RangeFilterDropdown = ({
    minValue,
    maxValue,
    onMinChange,
    onMaxChange,
    confirm,
    clearFilters,
    suffix = '',
  }: {
    minValue: number | null;
    maxValue: number | null;
    onMinChange: (val: number | null) => void;
    onMaxChange: (val: number | null) => void;
    confirm: () => void;
    clearFilters?: () => void;
    suffix?: string;
  }) => (
    <div style={{ padding: 8 }}>
      <Space direction="vertical">
        <InputNumber
          placeholder={`Min ${suffix}`}
          value={minValue}
          onChange={onMinChange}
          style={{ width: '100%' }}
        />
        <InputNumber
          placeholder={`Max ${suffix}`}
          value={maxValue}
          onChange={onMaxChange}
          style={{ width: '100%' }}
        />
        <Space>
          <Button
            type="primary"
            size="small"
            onClick={confirm}
          >
            Filter
          </Button>
          <Button
            size="small"
            onClick={() => {
              clearFilters?.();
              confirm();
            }}
          >
            Reset
          </Button>
        </Space>
      </Space>
    </div>
  );
  
  const datePresets = [
    { label: 'Last 10 Years', months: 120 },
    { label: 'Last 5 Years', months: 60 },
    { label: 'Last 4 Years', months: 48 },
    { label: 'Last 3 Years', months: 36 },
    { label: 'Last 2 Years', months: 24 },
    { label: 'Last Year', months: 12 },
    { label: 'Last 6 Months', months: 6 },
    { label: 'Last 3 Months', months: 3 },
    { label: 'Last 2 Months', months: 2 },
    { label: 'Last Month', months: 1 },
  ];
  
  const DateRangeFilterDropdown = ({
    dateFrom,
    dateTo,
    onDateChange,
    confirm,
    clearFilters,
  }: {
    dateFrom: Date | null;
    dateTo: Date | null;
    onDateChange: (from: Date | null, to: Date | null) => void;
    confirm: () => void;
    clearFilters?: () => void;
  }) => {
    const applyPreset = (months: number) => {
      const to = new Date();
      const from = new Date();
      from.setMonth(from.getMonth() - months);
      onDateChange(from, to);
    };
    
    return (
      <div style={{ padding: 8, minWidth: 280 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div style={{ marginBottom: 4 }}>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 6 }}>Quick select:</div>
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              {datePresets.map((preset) => (
                <Button
                  key={preset.months}
                  size="small"
                  type="dashed"
                  onClick={() => applyPreset(preset.months)}
                  style={{ width: '100%' }}
                >
                  {preset.label}
                </Button>
              ))}
            </Space>
          </div>
          <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 8 }}>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 6 }}>Custom range:</div>
            <RangePicker
              value={[
                dateFrom ? dayjs(dateFrom) : null,
                dateTo ? dayjs(dateTo) : null,
              ]}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  onDateChange(dates[0].toDate(), dates[1].toDate());
                } else {
                  onDateChange(null, null);
                }
              }}
              format="DD/MM/YYYY"
              style={{ width: '100%' }}
            />
          </div>
          <Space style={{ marginTop: 4 }}>
            <Button
              type="primary"
              size="small"
              onClick={confirm}
            >
              Filter
            </Button>
            <Button
              size="small"
              onClick={() => {
                clearFilters?.();
                confirm();
              }}
            >
              Reset
            </Button>
          </Space>
        </Space>
      </div>
    );
  };
  
  const columns: ColumnsType<ParsedFlat> = [
    {
      title: 'Building',
      dataIndex: 'building',
      key: 'building',
      width: 140,
      filters: uniqueValues.buildings.map(b => ({ text: b, value: b })),
      onFilter: (value, record) => record.building === value,
      sorter: (a, b) => a.building.localeCompare(b.building),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      width: 220,
      ellipsis: true,
      render: (address: string, record) => (
        <a href={record.url} target="_blank" rel="noopener noreferrer">
          {address}
        </a>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      sorter: (a, b) => a.dateObj.getTime() - b.dateObj.getTime(),
      defaultSortOrder: 'descend',
      filterDropdown: (props: FilterDropdownProps) => (
        <DateRangeFilterDropdown
          dateFrom={filters.dateFrom}
          dateTo={filters.dateTo}
          onDateChange={(from, to) => {
            setFilter('dateFrom', from);
            setFilter('dateTo', to);
          }}
          confirm={props.confirm}
          clearFilters={() => {
            setFilter('dateFrom', null);
            setFilter('dateTo', null);
          }}
        />
      ),
      filtered: filters.dateFrom !== null || filters.dateTo !== null,
    },
    {
      title: 'Rooms',
      dataIndex: 'rooms',
      key: 'rooms',
      width: 80,
      filters: uniqueValues.rooms.map(r => ({ text: `${r}`, value: r })),
      filteredValue: filters.rooms.length > 0 ? filters.rooms : null,
      onFilter: (value, record) => record.rooms === value,
      sorter: (a, b) => a.rooms - b.rooms,
    },
    {
      title: 'Floor',
      dataIndex: 'floor',
      key: 'floor',
      width: 80,
      filters: uniqueValues.floors.map(f => ({ text: `${f}`, value: f })),
      filteredValue: filters.floors.length > 0 ? filters.floors : null,
      onFilter: (value, record) => record.floorCurrent === value,
      sorter: (a, b) => a.floorCurrent - b.floorCurrent,
    },
    {
      title: 'Area (m²)',
      dataIndex: 'area',
      key: 'area',
      width: 100,
      sorter: (a, b) => a.areaNum - b.areaNum,
      filterDropdown: (props: FilterDropdownProps) => (
        <RangeFilterDropdown
          minValue={filters.areaMin}
          maxValue={filters.areaMax}
          onMinChange={(val) => setFilter('areaMin', val)}
          onMaxChange={(val) => setFilter('areaMax', val)}
          confirm={props.confirm}
          clearFilters={() => {
            setFilter('areaMin', null);
            setFilter('areaMax', null);
          }}
          suffix="m²"
        />
      ),
      filtered: filters.areaMin !== null || filters.areaMax !== null,
    },
    {
      title: 'Inner Area',
      dataIndex: 'apartment_area',
      key: 'apartment_area',
      width: 100,
      sorter: (a, b) => a.apartmentAreaNum - b.apartmentAreaNum,
    },
    {
      title: 'Price (€)',
      dataIndex: 'priceNum',
      key: 'price',
      width: 120,
      render: (price: number) => <strong>{formatPrice(price)} €</strong>,
      sorter: (a, b) => a.priceNum - b.priceNum,
      filterDropdown: (props: FilterDropdownProps) => (
        <RangeFilterDropdown
          minValue={filters.priceMin}
          maxValue={filters.priceMax}
          onMinChange={(val) => setFilter('priceMin', val)}
          onMaxChange={(val) => setFilter('priceMax', val)}
          confirm={props.confirm}
          clearFilters={() => {
            setFilter('priceMin', null);
            setFilter('priceMax', null);
          }}
          suffix="€"
        />
      ),
      filtered: filters.priceMin !== null || filters.priceMax !== null,
    },
    {
      title: '€/m²',
      dataIndex: 'pricePerSqmNum',
      key: 'pricePerSqm',
      width: 100,
      render: (price: number) => formatPrice(price),
      sorter: (a, b) => a.pricePerSqmNum - b.pricePerSqmNum,
    },
    {
      title: 'Year',
      dataIndex: 'year',
      key: 'year',
      width: 80,
      filters: uniqueValues.years.map(y => ({ text: `${y}`, value: y })),
      filteredValue: filters.years.length > 0 ? filters.years : null,
      onFilter: (value, record) => record.year === value,
      sorter: (a, b) => a.year - b.year,
    },
    {
      title: 'Type',
      dataIndex: 'new_or_renovated',
      key: 'type',
      width: 100,
      render: (type: string) => (
        <Tag color={type === 'Jaunbūve' ? 'green' : 'blue'}>
          {type || 'N/A'}
        </Tag>
      ),
    },
  ];
  
  const handleTableChange: TableProps<ParsedFlat>['onChange'] = (_, tableFilters) => {
    // Sync table filters with store
    if (tableFilters.rooms) {
      setFilter('rooms', tableFilters.rooms as number[]);
    }
    if (tableFilters.floor) {
      setFilter('floors', tableFilters.floor as number[]);
    }
    if (tableFilters.year) {
      setFilter('years', tableFilters.year as number[]);
    }
  };
  
  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#888' }}>
          Showing {filteredFlats.length} records
        </span>
        <Button size="small" onClick={resetFilters}>
          Reset All Filters
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={filteredFlats}
        rowKey="id"
        size="small"
        scroll={{ x: 1200 }}
        pagination={{
          pageSize: 20,
          showSizeChanger: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
        }}
        onChange={handleTableChange}
      />
    </div>
  );
};

