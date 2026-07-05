import React from 'react';
import { cn } from '../lib/utils';
// @ts-ignore
import logoSrcJpg from '../assets/logo.jpg';

// Vite will fail to build if logo.png doesn't exist, so let's try logo.jpg based on directory list
// But user requested logo.png, so let's try assuming it might exist or they made a typo. We will use logoSrcJpg for now as it exists.
const logoSrc = logoSrcJpg;

interface LogoProps {
  className?: string;
  imgClassName?: string;
  variant?: 'full' | 'compact';
  dark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ 
  className, 
  imgClassName,
  variant = 'compact',
  dark = false 
}) => {
  if (variant === 'compact') {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <img 
          src={logoSrc} 
          alt="Amarach Logo" 
          className={cn("h-10 w-auto object-contain transition-all duration-300", imgClassName)}
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://ui-avatars.com/api/?name=Amarach&background=005fa4&color=fff&bold=true";
          }}
        />
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center justify-center p-2", className)}>
      <img 
        src={logoSrc} 
        alt="Amarach Official Logo" 
        className={cn("w-80 max-w-full h-auto object-contain drop-shadow-sm", imgClassName)}
        onError={(e) => {
          (e.target as HTMLImageElement).src = "https://ui-avatars.com/api/?name=Amarach+SACCO&background=005fa4&color=fff&bold=true&size=512";
        }}
      />
    </div>
  );
};


