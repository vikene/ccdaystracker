import React from 'react';
import { Animated } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { Skeleton } from '@/components/ui/Skeleton';

afterEach(() => {
    jest.restoreAllMocks();
});

test('Skeleton starts its pulse on mount and stops it on unmount', async () => {
    const animation: Animated.CompositeAnimation = {
        start: jest.fn(),
        stop: jest.fn(),
        reset: jest.fn(),
    };
    jest.spyOn(Animated, 'loop').mockReturnValue(animation);

    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<Skeleton />);
    });

    expect(animation.start).toHaveBeenCalledTimes(1);
    expect(animation.stop).not.toHaveBeenCalled();

    await ReactTestRenderer.act(() => {
        tree!.unmount();
    });

    expect(animation.stop).toHaveBeenCalledTimes(1);
});