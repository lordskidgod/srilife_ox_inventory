import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Inventory, InventoryType } from '../../typings';
import WeightBar from '../utils/WeightBar';
import InventorySlot from './InventorySlot';
import { getTotalWeight } from '../../helpers';
import { useAppSelector } from '../../store';
import { useIntersection } from '../../hooks/useIntersection';

const PAGE_SIZE = 30;

const InventoryGrid: React.FC<{ inventory: Inventory }> = ({ inventory }) => {
  const weight = useMemo(
    () => (inventory.maxWeight !== undefined ? Math.floor(getTotalWeight(inventory.items) * 1000) / 1000 : 0),
    [inventory.maxWeight, inventory.items]
  );

  const formattedType = useMemo(() => {
    switch (inventory.type) {
      case InventoryType.PLAYER:
        return 'Player';
      case InventoryType.SHOP:
        return 'Shop';
      case InventoryType.CRAFTING:
        return 'Crafting';
      case InventoryType.CONTAINER:
        return 'Container';
      default:
        return inventory.type
          ? inventory.type
              .split('_')
              .map((piece) => piece.charAt(0).toUpperCase() + piece.slice(1))
              .join(' ')
          : '';
    }
  }, [inventory.type]);

  const slotSummary = useMemo(() => {
    const totalSlots = inventory.slots;
    const filledSlots = inventory.items?.length ?? 0;

    if (!totalSlots) {
      return filledSlots ? `${filledSlots} slots` : '';
    }

    return `${filledSlots}/${totalSlots} slots`;
  }, [inventory.items, inventory.slots]);

  const maxWeightKg = useMemo(() => (inventory.maxWeight ? inventory.maxWeight / 1000 : 0), [inventory.maxWeight]);
  const currentWeightKg = useMemo(() => (inventory.maxWeight ? weight / 1000 : 0), [inventory.maxWeight, weight]);

  const formatWeight = (value: number) =>
    value.toLocaleString('en-us', {
      minimumFractionDigits: value >= 100 ? 1 : 2,
      maximumFractionDigits: 2,
    });

  const [page, setPage] = useState(0);
  const containerRef = useRef(null);
  const { ref, entry } = useIntersection({ threshold: 0.5 });
  const isBusy = useAppSelector((state) => state.inventory.isBusy);

  useEffect(() => {
    if (entry && entry.isIntersecting) {
      setPage((prev) => ++prev);
    }
  }, [entry]);
  return (
    <>
      <div className="inventory-grid-wrapper" style={{ pointerEvents: isBusy ? 'none' : 'auto' }}>
        <div className="inventory-grid-header">
          <div className="inventory-grid-title">
            {inventory.label && <p className="inventory-grid-title-label">{inventory.label}</p>}
            {(formattedType || slotSummary) && (
              <div className="inventory-grid-title-meta">
                {formattedType && <span>{formattedType}</span>}
                {formattedType && slotSummary && <span className="inventory-grid-title-separator" />}
                {slotSummary && <span>{slotSummary}</span>}
              </div>
            )}
          </div>
          {inventory.maxWeight && (
            <div className="inventory-grid-weight">
              <span className="inventory-grid-weight-current">{`${formatWeight(currentWeightKg)}kg`}</span>
              <span className="inventory-grid-weight-divider" />
              <span className="inventory-grid-weight-total">{`${formatWeight(maxWeightKg)}kg`}</span>
            </div>
          )}
        </div>
        <WeightBar percent={inventory.maxWeight ? (weight / inventory.maxWeight) * 100 : 0} />
        <div className="inventory-grid-container" ref={containerRef}>
          <>
            {inventory.items.slice(0, (page + 1) * PAGE_SIZE).map((item, index) => (
              <InventorySlot
                key={`${inventory.type}-${inventory.id}-${item.slot}`}
                item={item}
                ref={index === (page + 1) * PAGE_SIZE - 1 ? ref : null}
                inventoryType={inventory.type}
                inventoryGroups={inventory.groups}
                inventoryId={inventory.id}
              />
            ))}
          </>
        </div>
      </div>
    </>
  );
};

export default InventoryGrid;
