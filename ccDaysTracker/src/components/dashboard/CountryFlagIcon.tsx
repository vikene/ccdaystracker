import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export type FlagCode = 'CA' | 'US' | 'IN' | 'IT' | 'MX' | 'UK' | 'OTHER';

type CountryFlagIconProps = {
    code: FlagCode;
    width?: number;
    height?: number;
};

type FlagSize = {
    width: number;
    height: number;
};

function FlagCanada({ width, height }: FlagSize): React.JSX.Element {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 16">
            <Rect x="0" y="0" width="24" height="16" rx="2" fill="#FFFFFF" />
            <Rect x="0" y="0" width="5" height="16" fill="#D52B1E" />
            <Rect x="19" y="0" width="5" height="16" fill="#D52B1E" />
            <Path
                d="M12 2.5l.7 1.8 1.7-.5-.8 1.7 1.6.9-1.8.6.3 1.8-1.3-.9V12h-1v-3.4l-1.3.9.3-1.8-1.8-.6 1.6-.9-.8-1.7 1.7.5z"
                fill="#D52B1E"
            />
        </Svg>
    );
}

function FlagUsa({ width, height }: FlagSize): React.JSX.Element {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 16">
            <Rect x="0" y="0" width="24" height="16" rx="2" fill="#FFFFFF" />
            <Rect x="0" y="0" width="24" height="2" fill="#B22234" />
            <Rect x="0" y="4" width="24" height="2" fill="#B22234" />
            <Rect x="0" y="8" width="24" height="2" fill="#B22234" />
            <Rect x="0" y="12" width="24" height="2" fill="#B22234" />
            <Rect x="0" y="0" width="11" height="8" fill="#3C3B6E" />
        </Svg>
    );
}

function FlagIndia({ width, height }: FlagSize): React.JSX.Element {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 16">
            <Rect x="0" y="0" width="24" height="16" rx="2" fill="#FFFFFF" />
            <Rect x="0" y="0" width="24" height="5.33" fill="#FF9933" />
            <Rect x="0" y="10.67" width="24" height="5.33" fill="#138808" />
            <Circle cx="12" cy="8" r="1.8" stroke="#000080" strokeWidth="1" fill="none" />
        </Svg>
    );
}

function FlagItaly({ width, height }: FlagSize): React.JSX.Element {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 16">
            <Rect x="0" y="0" width="24" height="16" rx="2" fill="#FFFFFF" />
            <Rect x="0" y="0" width="8" height="16" fill="#009246" />
            <Rect x="16" y="0" width="8" height="16" fill="#CE2B37" />
        </Svg>
    );
}

function FlagMexico({ width, height }: FlagSize): React.JSX.Element {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 16">
            <Rect x="0" y="0" width="24" height="16" rx="2" fill="#FFFFFF" />
            <Rect x="0" y="0" width="8" height="16" fill="#006847" />
            <Rect x="16" y="0" width="8" height="16" fill="#CE1126" />
            <Circle cx="12" cy="8" r="1.2" fill="#8C6A2F" />
        </Svg>
    );
}

function FlagUk({ width, height }: FlagSize): React.JSX.Element {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 16">
            <Rect x="0" y="0" width="24" height="16" rx="2" fill="#012169" />
            <Path d="M0 1.2L8.4 6.7h2.2L0 0.2zM24 1.2L15.6 6.7h-2.2L24 0.2z" fill="#FFFFFF" />
            <Path d="M0 14.8l8.4-5.5h2.2L0 15.8zM24 14.8l-8.4-5.5h-2.2L24 15.8z" fill="#FFFFFF" />
            <Path d="M0 0.8L9 6.8h1L0 0zM24 0.8L15 6.8h-1L24 0z" fill="#C8102E" />
            <Path d="M0 15.2L9 9.2h1L0 16zM24 15.2l-9-6h-1l10 6.8z" fill="#C8102E" />
            <Rect x="10" y="0" width="4" height="16" fill="#FFFFFF" />
            <Rect x="0" y="6" width="24" height="4" fill="#FFFFFF" />
            <Rect x="10.8" y="0" width="2.4" height="16" fill="#C8102E" />
            <Rect x="0" y="6.8" width="24" height="2.4" fill="#C8102E" />
        </Svg>
    );
}

function FlagFallback({ width, height }: FlagSize): React.JSX.Element {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 16">
            <Rect x="0" y="0" width="24" height="16" rx="2" fill="#E2E8F0" />
            <G transform="translate(7.2 3.3)">
                <Path
                    d="M9.2 0.5L6.4 3.3H4.7L2.1 5.9H0.7L0 6.6l1.2 1.2 0.7-0.7h1.4l2.6-2.6H7.6l2.8-2.8z"
                    fill="#475569"
                />
            </G>
        </Svg>
    );
}

export function CountryFlagIcon({
    code,
    width = 24,
    height = 16,
}: CountryFlagIconProps): React.JSX.Element {
    if (code === 'CA') {
        return <FlagCanada width={width} height={height} />;
    }
    if (code === 'US') {
        return <FlagUsa width={width} height={height} />;
    }
    if (code === 'IN') {
        return <FlagIndia width={width} height={height} />;
    }
    if (code === 'IT') {
        return <FlagItaly width={width} height={height} />;
    }
    if (code === 'MX') {
        return <FlagMexico width={width} height={height} />;
    }
    if (code === 'UK') {
        return <FlagUk width={width} height={height} />;
    }
    return <FlagFallback width={width} height={height} />;
}

export default CountryFlagIcon;
