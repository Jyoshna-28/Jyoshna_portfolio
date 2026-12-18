import React from 'react';

export const PixelAvatar: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 16 16"
    className={`${className} rounded border-2 border-pink-300/60 bg-[#3a224d] shrink-0`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Background */}
    <rect width="16" height="16" fill="#3a224d" />
    {/* Hair back */}
    <rect x="3" y="2" width="10" height="11" fill="#3b2318" />
    {/* Hair top */}
    <rect x="4" y="1" width="8" height="2" fill="#4a2d20" />
    {/* Face */}
    <rect x="4" y="4" width="8" height="7" fill="#f5c5a8" />
    {/* Bangs */}
    <rect x="4" y="3" width="5" height="2" fill="#3b2318" />
    <rect x="9" y="3" width="3" height="1" fill="#4a2d20" />
    {/* Side hair locks */}
    <rect x="3" y="4" width="1" height="8" fill="#3b2318" />
    <rect x="12" y="4" width="1" height="8" fill="#3b2318" />
    {/* Eyes */}
    <rect x="5" y="6" width="2" height="2" fill="#1f1410" />
    <rect x="9" y="6" width="2" height="2" fill="#1f1410" />
    <rect x="6" y="6" width="1" height="1" fill="#ffffff" />
    <rect x="10" y="6" width="1" height="1" fill="#ffffff" />
    {/* Blush */}
    <rect x="4" y="8" width="1" height="1" fill="#f28d98" />
    <rect x="11" y="8" width="1" height="1" fill="#f28d98" />
    {/* Smile */}
    <rect x="7" y="9" width="2" height="1" fill="#c45c5c" />
    {/* Pink Cardigan + White Inner */}
    <rect x="4" y="11" width="3" height="5" fill="#e85bb2" />
    <rect x="7" y="11" width="2" height="5" fill="#fff5f8" />
    <rect x="9" y="11" width="3" height="5" fill="#e85bb2" />
  </svg>
);
