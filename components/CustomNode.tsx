import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

const getNodeColor = (type: string) => {
    const colors = [
        '#2563eb', // blue-600
        '#059669', // emerald-600
        '#d97706', // amber-600
        '#7c3aed', // violet-600
        '#0891b2', // cyan-600
    ];
    let hash = 0;
    if (!type) return colors[0];
    for (let i = 0; i < type.length; i++) {
        hash = type.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
};
export const CustomNode = memo(({ data }: NodeProps) => {
    const borderColor = getNodeColor(data?.type);
    return (
        <div
            className="px-4 py-2 shadow-md rounded-md bg-white border min-w-[150px]"
            style={{
                borderColor: borderColor,
                borderWidth: '2px'
            }}
        >
            <div className="flex flex-col items-center">
                <div className="text-sm font-bold text-gray-900">{data?.id}</div>
                {data.type && <div className="text-xs text-gray-500">{data.type}</div>}
            </div>

            {/* Top Handle - Target */}
            {/* <Handle
                type="target"
                position={Position.Top}
                id="top"
                className="w-3 h-3 !bg-gray-400"
            /> */}
            {/* Bottom Handle - Source */}
            {/* <Handle
                type="source"
                position={Position.Bottom}
                id="bottom"
                className="w-3 h-3 !bg-gray-400"
            /> */}
            {/* Left Handle - Target */}
            <Handle
                type="target"
                position={Position.Left}
                id="left"
                className="!bg-gray-400"
            />
            {/* Right Handle - Source */}
            <Handle
                type="source"
                position={Position.Right}
                id="right"
                className="!bg-gray-400"
            />
        </div>
    );
});
