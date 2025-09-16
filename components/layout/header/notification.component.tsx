import { useEffect, useRef, useState } from 'react'
import { Bell, X } from 'lucide-react';
import "./HeaderLayout.scss";

export interface NotificationProps {
  quantity: number;
  children?: React.ReactNode;
  onClick?: () => void;
}
export const Notification = ({ quantity = 0, onClick, children }: NotificationProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown if clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className='relative' ref={dropdownRef}>
      <div className='relative p-1 cursor-pointer' onClick={() => {
        setIsOpen(!isOpen);
        onClick && onClick();
      }}
      >
        <Bell />
        <div className='notification-quantity'>{quantity}</div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="notification-menu-dropdown">
          <div className="flex justify-between items-center px-4 py-1 border-b">
            <span className="font-semibold">Notifications</span>
            <button onClick={() => setIsOpen(false)}>
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>
          <div className="contain-body">
            {children}
          </div>
        </div>
      )}
    </div>
  )
}
