'use client';

import React, { useState } from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Select,
  SelectItem,
  Slider,
  Checkbox,
  Divider,
  Chip
} from '@heroui/react';
import { HiAdjustmentsHorizontal, HiXMark } from 'react-icons/hi2';

export interface SimpleMobileFilters {
  ageRange: { min: number; max: number };
  branch: string;
  location: string;
  height: { min: number; max: number };
  wantChildren: string;
  relationshipGoals: string;
  withPhoto: boolean;
  onlineOnly: boolean;
  verifiedOnly: boolean;
}

interface MobileFiltersProps {
  isOpen: boolean;
  onClose: () => void;
  filters: SimpleMobileFilters;
  onFiltersChange: (filters: SimpleMobileFilters) => void;
  onApply: () => void;
  onReset: () => void;
}

const MobileFilters: React.FC<MobileFiltersProps> = ({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
  onApply,
  onReset
}) => {
  const [localFilters, setLocalFilters] = useState<SimpleMobileFilters>(filters);

  // Update local filters when props change
  React.useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const updateFilter = (key: keyof SimpleMobileFilters, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleApply = () => {
    onApply();
    onClose();
  };

  const handleReset = () => {
    const defaultFilters: SimpleMobileFilters = {
      ageRange: { min: 18, max: 80 },
      branch: 'all',
      location: 'all',
      height: { min: 150, max: 200 },
      wantChildren: 'any',
      relationshipGoals: 'any',
      withPhoto: false,
      onlineOnly: false,
      verifiedOnly: false
    };
    setLocalFilters(defaultFilters);
    onFiltersChange(defaultFilters);
    onReset();
  };

  // Military branches
  const militaryBranches = [
    { key: 'all', label: 'All Branches' },
    { key: 'navy', label: 'Navy' },
    { key: 'army', label: 'Army' },
    { key: 'air-force', label: 'Air Force' },
    { key: 'police', label: 'Police' },
    { key: 'immigration', label: 'Immigration' },
    { key: 'customs', label: 'Customs' }
  ];

  // Location options
  const locationOptions = [
    { key: 'all', label: 'All Locations' },
    { key: 'lagos', label: 'Lagos' },
    { key: 'abuja', label: 'Abuja' },
    { key: 'kano', label: 'Kano' },
    { key: 'port-harcourt', label: 'Port Harcourt' },
    { key: 'ibadan', label: 'Ibadan' },
    { key: 'kaduna', label: 'Kaduna' },
    { key: 'benin', label: 'Benin City' },
    { key: 'jos', label: 'Jos' },
    { key: 'maiduguri', label: 'Maiduguri' },
    { key: 'enugu', label: 'Enugu' }
  ];

  // Want children options
  const wantChildrenOptions = [
    { key: 'any', label: 'Any' },
    { key: 'yes', label: 'Wants Children' },
    { key: 'no', label: 'No Children' },
    { key: 'maybe', label: 'Maybe' },
    { key: 'have-and-want-more', label: 'Have & Want More' }
  ];

  // Relationship goals options
  const relationshipGoalsOptions = [
    { key: 'any', label: 'Any' },
    { key: 'serious', label: 'Serious Relationship' },
    { key: 'casual', label: 'Casual Dating' },
    { key: 'marriage', label: 'Marriage' },
    { key: 'friendship', label: 'Friendship' }
  ];

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      size="full"
      scrollBehavior="inside"
      placement="center"
      classNames={{
        base: "m-0 sm:mx-4 sm:my-8 max-w-none sm:max-w-md h-full sm:h-auto",
        wrapper: "items-end sm:items-center justify-center",
        body: "py-4",
        header: "border-b border-gray-200 pb-3",
        footer: "border-t border-gray-200 pt-3"
      }}
      motionProps={{
        variants: {
          enter: {
            y: 0,
            opacity: 1,
            transition: {
              duration: 0.3,
              ease: "easeOut",
            },
          },
          exit: {
            y: 20,
            opacity: 0,
            transition: {
              duration: 0.2,
              ease: "easeIn",
            },
          },
        }
      }}
    >
      <ModalContent>
        <ModalHeader className="flex items-center justify-between px-4">
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          <Button
            isIconOnly
            variant="light"
            onPress={onClose}
            className="text-gray-500 min-w-8 w-8 h-8"
          >
            <HiXMark className="w-4 h-4" />
          </Button>
        </ModalHeader>
        
        <ModalBody className="px-4">
          <div className="space-y-4">
            {/* Age Range */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900">
                Age: {localFilters.ageRange.min} - {localFilters.ageRange.max}
              </label>
              <Slider
                value={[localFilters.ageRange.min, localFilters.ageRange.max]}
                onChange={(value) => updateFilter('ageRange', { min: value[0], max: value[1] })}
                minValue={18}
                maxValue={80}
                step={1}
                className="w-full"
                size="md"
                color="secondary"
              />
            </div>

            {/* Height Range */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900">
                Height: {localFilters.height.min}cm - {localFilters.height.max}cm
              </label>
              <Slider
                value={[localFilters.height.min, localFilters.height.max]}
                onChange={(value) => updateFilter('height', { min: value[0], max: value[1] })}
                minValue={150}
                maxValue={200}
                step={1}
                className="w-full"
                size="md"
                color="secondary"
              />
            </div>

            {/* Military Branch */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900">Military Branch</label>
              <Select
                selectedKeys={[localFilters.branch]}
                onSelectionChange={(keys) => updateFilter('branch', Array.from(keys)[0] as string)}
                placeholder="Select branch"
                size="md"
                variant="bordered"
                className="w-full"
              >
                {militaryBranches.map((branch) => (
                  <SelectItem key={branch.key} value={branch.key}>
                    {branch.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900">Location</label>
              <Select
                selectedKeys={[localFilters.location]}
                onSelectionChange={(keys) => updateFilter('location', Array.from(keys)[0] as string)}
                placeholder="Select location"
                size="md"
                variant="bordered"
                className="w-full"
              >
                {locationOptions.map((location) => (
                  <SelectItem key={location.key} value={location.key}>
                    {location.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {/* Want Children */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900">Want Children</label>
              <Select
                selectedKeys={[localFilters.wantChildren]}
                onSelectionChange={(keys) => updateFilter('wantChildren', Array.from(keys)[0] as string)}
                placeholder="Select preference"
                size="md"
                variant="bordered"
                className="w-full"
              >
                {wantChildrenOptions.map((option) => (
                  <SelectItem key={option.key} value={option.key}>
                    {option.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {/* Relationship Goals */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900">Relationship Goals</label>
              <Select
                selectedKeys={[localFilters.relationshipGoals]}
                onSelectionChange={(keys) => updateFilter('relationshipGoals', Array.from(keys)[0] as string)}
                placeholder="Select goal"
                size="md"
                variant="bordered"
                className="w-full"
              >
                {relationshipGoalsOptions.map((option) => (
                  <SelectItem key={option.key} value={option.key}>
                    {option.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {/* Quick Filters */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-900">Quick Filters</h3>
              
              <div className="space-y-3">
                <Checkbox
                  isSelected={localFilters.withPhoto}
                  onValueChange={(checked) => updateFilter('withPhoto', checked)}
                  size="lg"
                  color="secondary"
                >
                  <span className="text-base">Members with photos only</span>
                </Checkbox>

                <Checkbox
                  isSelected={localFilters.onlineOnly}
                  onValueChange={(checked) => updateFilter('onlineOnly', checked)}
                  size="lg"
                  color="secondary"
                >
                  <span className="text-base">Online members only</span>
                </Checkbox>

                <Checkbox
                  isSelected={localFilters.verifiedOnly}
                  onValueChange={(checked) => updateFilter('verifiedOnly', checked)}
                  size="lg"
                  color="secondary"
                >
                  <span className="text-base">Verified members only</span>
                </Checkbox>
              </div>
            </div>
          </div>
        </ModalBody>
        
        <ModalFooter className="px-4 py-3">
          <div className="flex gap-2 w-full">
            <Button
              variant="bordered"
              onPress={handleReset}
              className="flex-1"
              size="md"
            >
              Reset
            </Button>
            <Button
              color="secondary"
              onPress={handleApply}
              className="flex-1"
              size="md"
            >
              Apply
            </Button>
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default MobileFilters;