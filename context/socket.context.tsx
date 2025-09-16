"use client";
import { SocketIOService } from '@service/index';
import { createContext, useState, ReactNode, Dispatch, SetStateAction, useCallback, useEffect, useContext } from 'react';
import { Socket } from 'socket.io-client';
import { UserChannelProvider } from './user-channel';
import { ChatChannelProvider } from './chat-channel';
import { NotificationChannelProvider } from './notification-channel';
import { EventChannelProvider } from './event-channel';

enum SocketNamespaces {
  CHAT = 'chat',
  NOTIFICATION = 'notification',
  USER = 'user',
  EVENT = 'event'
};

export type SocketAcknowlege<T = undefined> =
  {
    acknowledge: true,
    message: string,
    data: T
  } |
  {
    acknowledge: false,
    message: string
  }

export interface SocketContextInterface {
  socketIO: SocketIOProvider;
  setSocketIO: Dispatch<SetStateAction<SocketIOProvider>>;
  getSocketIO: (namespace: keyof typeof SocketNamespaces) => Socket | undefined;
}
// Create the context with a default value of undefined
export const SocketContext = createContext<SocketContextInterface>({
  socketIO: {
    user: undefined,
    chat: undefined,
    notification: undefined,
    event: undefined
  },
  setSocketIO: () => { },
  getSocketIO: (namespace: keyof typeof SocketNamespaces) => {
    return undefined;
  }
});

interface SocketProviderProps {
  children: ReactNode;
  token: string | undefined
}

export interface SocketIOProvider {
  user: Socket | undefined;
  chat: Socket | undefined;
  notification: Socket | undefined;
  event: Socket | undefined;
};

export const SocketProvider: React.FC<SocketProviderProps> = ({ children, token }) => {
  const [socketIO, setSocketIO] = useState<SocketIOProvider>({
    user: undefined,
    chat: undefined,
    notification: undefined,
    event: undefined
  });

  const initializeSocketIO = useCallback(() => {
    const socketIO: SocketIOProvider = {
      user: undefined,
      chat: undefined,
      notification: undefined,
      event: undefined
    };

    for (const namespace in SocketNamespaces) {
      const socket = SocketIOService.connectSocketIO({
        url: '',
        token: token ? token : '',
        namespace: SocketNamespaces[namespace as keyof typeof SocketNamespaces]
      });
      if (socket) {
        socketIO[SocketNamespaces[namespace as keyof typeof SocketNamespaces]] = socket;
      }
    }
    setSocketIO({
      ...socketIO
    });
  }, [token]);

  const getSocketIO = (namespace: keyof typeof SocketNamespaces): Socket | undefined => {
    if (socketIO) {

      return socketIO[SocketNamespaces[namespace]];
    }
  }

  useEffect(() => {
    console.log('Socket context')
    if (token) {
      initializeSocketIO();
    }
  }, [token]);

  return (
    <SocketContext.Provider value={{ socketIO, setSocketIO, getSocketIO }}>
      <UserChannelProvider
        socket={socketIO}>

        <ChatChannelProvider
          socket={socketIO}>

          <NotificationChannelProvider
            socket={socketIO}>

            <EventChannelProvider
              socket={socketIO}>
              {children}
            </EventChannelProvider>

          </NotificationChannelProvider>

        </ChatChannelProvider>

      </UserChannelProvider>
    </SocketContext.Provider>
  );
};

export function useSocketContext() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocketContext must be used within a SocketProvider');
  }
  return context;
}
