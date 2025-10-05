import React, { useState, useEffect } from 'react';
import type { Room } from '../types';
import { MicrophoneIcon, UserGroupIcon } from './icons/Icons';
import { api } from '../services/api';

const RoomCard: React.FC<{ room: Room }> = ({ room }) => {
    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 flex flex-col space-y-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <h3 className="text-lg font-bold text-bex-dark-text dark:text-bex-light-gray flex-grow">{room.topic}</h3>
            
            <div className="flex -space-x-4 -space-x-reverse rtl:space-x-reverse">
                {room.speakers.map(speaker => (
                    <img key={speaker.id} src={speaker.avatarUrl} alt={speaker.name} className="h-10 w-10 rounded-full object-cover border-2 border-bex-light dark:border-bex-dark" />
                ))}
            </div>
            <p className="text-sm text-bex-gray-text dark:text-bex-gray">
                {room.speakers.map(s => s.name.split(' ')[0]).join(', ')} يتحدثون
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center space-x-2 space-x-reverse text-bex-gray-text dark:text-bex-gray">
                    <UserGroupIcon className="h-5 w-5" />
                    <span>{room.listenersCount}</span>
                </div>
                <button className="flex items-center space-x-2 space-x-reverse rounded-full bg-bex-accent/80 py-2 px-5 font-bold text-bex-darker transition-all duration-300 hover:bg-bex-accent transform hover:scale-105">
                    <MicrophoneIcon className="h-5 w-5" />
                    <span>انضم الآن</span>
                </button>
            </div>
        </div>
    );
};

const RoomCardSkeleton: React.FC = () => (
    <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 flex flex-col space-y-4 animate-pulse">
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
        <div className="flex -space-x-4 -space-x-reverse rtl:space-x-reverse">
            <div className="h-10 w-10 rounded-full bg-gray-300 dark:bg-gray-700 border-2 border-bex-light dark:border-bex-dark"></div>
            <div className="h-10 w-10 rounded-full bg-gray-300 dark:bg-gray-700 border-2 border-bex-light dark:border-bex-dark"></div>
            <div className="h-10 w-10 rounded-full bg-gray-300 dark:bg-gray-700 border-2 border-bex-light dark:border-bex-dark"></div>
        </div>
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
        <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-800">
            <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-1/4"></div>
            <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded-full w-1/3"></div>
        </div>
    </div>
);

export const IndustryRooms: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.fetchRooms()
      .then(setRooms)
      .catch(err => {
        console.error("Failed to fetch rooms", err);
        setError("لا يمكن تحميل الغرف حاليًا.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-bex-dark-text dark:text-bex-light-gray">الغرف الصناعية</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <RoomCardSkeleton />
            <RoomCardSkeleton />
            <RoomCardSkeleton />
            <RoomCardSkeleton />
          </div>
        </div>
    );
  }

  if (error) {
    return <div className="text-center p-10 text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-bex-dark-text dark:text-bex-light-gray">الغرف الصناعية</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rooms.map(room => (
          <RoomCard key={room.id} room={room} />
        ))}
      </div>
    </div>
  );
};