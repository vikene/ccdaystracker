/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { InsightsHeader } from '@/components/insights';

describe('InsightsHeader', () => {
    test('renders header with title, subtitle, and chart emoji avatar', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<InsightsHeader />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });
});
