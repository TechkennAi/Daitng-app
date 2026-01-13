'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@heroui/react';
import { Loader } from '@googlemaps/js-api-loader';

interface LocationAutocompleteProps {
  value: string;
  onChange: (location: string, placeDetails?: google.maps.places.PlaceResult) => void;
  placeholder?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  value,
  onChange,
  placeholder = "Enter location",
  className = "",
  size = "sm",
  label
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(true);

  useEffect(() => {
    const initializeAutocomplete = async () => {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      
      // Check if API key is properly configured
      if (!apiKey || apiKey === 'your-google-maps-api-key') {
        console.warn('Google Maps API key not configured. Location autocomplete will work as a regular text input.');
        setHasApiKey(false);
        setIsLoaded(true);
        return;
      }

      try {
        const loader = new Loader({
          apiKey: apiKey,
          version: 'weekly',
          libraries: ['places']
        });

        await loader.load();
        setIsLoaded(true);

        if (inputRef.current && !autocompleteRef.current && hasApiKey) {
          autocompleteRef.current = new google.maps.places.Autocomplete(
            inputRef.current,
            {
              types: ['(cities)'],
              fields: ['place_id', 'formatted_address', 'name', 'geometry']
            }
          );

          autocompleteRef.current.addListener('place_changed', () => {
            const place = autocompleteRef.current?.getPlace();
            if (place && place.formatted_address) {
              onChange(place.formatted_address, place);
            }
          });
        }
      } catch (error) {
        console.error('Error loading Google Maps API:', error);
        setIsLoaded(true); // Still allow manual input
      }
    };

    initializeAutocomplete();

    return () => {
      if (autocompleteRef.current) {
        google.maps.event.clearInstanceListeners(autocompleteRef.current);
      }
    };
  }, [onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
          {label}
        </label>
      )}
      <Input
        ref={inputRef}
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        size={size}
        className="w-full"
        endContent={
          !isLoaded ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
          ) : !hasApiKey ? (
            <div className="text-xs text-gray-500" title="Google Maps API key not configured">
              📍
            </div>
          ) : null
        }
      />
    </div>
  );
};

export default LocationAutocomplete;