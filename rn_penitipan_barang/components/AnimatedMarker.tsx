import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { Marker } from './MapViewWrapper';

interface AnimatedMarkerProps {
  coordinate: { latitude: number; longitude: number };
  title?: string;
  description?: string;
  children: React.ReactNode;
  onRef?: (ref: any) => void;
  anchor?: { x: number; y: number };
  calloutAnchor?: { x: number; y: number };
}

export default function AnimatedMarker({ 
  coordinate, 
  title, 
  description, 
  children, 
  onRef,
  anchor,
  calloutAnchor 
}: AnimatedMarkerProps) {
  const animatedCoordinate = useRef(new Animated.ValueXY({
    x: coordinate.longitude,
    y: coordinate.latitude
  })).current;

  useEffect(() => {
    Animated.timing(animatedCoordinate, {
      toValue: {
        x: coordinate.longitude,
        y: coordinate.latitude
      },
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [coordinate.latitude, coordinate.longitude]);

  return (
    <Marker
      ref={onRef}
      coordinate={{
        latitude: animatedCoordinate.y._value,
        longitude: animatedCoordinate.x._value
      }}
      title={title}
      description={description}
      anchor={anchor}
      calloutAnchor={calloutAnchor}
    >
      {children}
    </Marker>
  );
}