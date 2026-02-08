import { Bell, Settings, Users } from 'lucide-react';
import { currentAgent } from '../data/mockData';

export default function Header() {
  return (
    <div className="h-12 bg-gray-900 border-b border-gray-800 flex items-center px-4 justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="text-indigo-400 font-bold text-sm tracking-wide">PROP CRM</div>
        <span className="text-gray-700">|</span>
        <nav className="flex items-center gap-1">
          {['Inbox', 'Клиенты', 'Аналитика'].map((item, i) => (
            <button
              key={item}
              className={`text-xs px-3 py-1 rounded-md transition-colors ${
                i === 0 ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <button className="p-1.5 text-gray-500 hover:text-gray-300 transition-colors relative">
          <Bell size={16} />
          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-indigo-500 rounded-full" />
        </button>
        <button className="p-1.5 text-gray-500 hover:text-gray-300 transition-colors">
          <Users size={16} />
        </button>
        <button className="p-1.5 text-gray-500 hover:text-gray-300 transition-colors">
          <Settings size={16} />
        </button>
        <div className="flex items-center gap-2 ml-2 pl-2 border-l border-gray-800">
          <div className="relative">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ backgroundColor: currentAgent.color }}
            >
              {currentAgent.initials}
            </div>
            <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-400 rounded-full border border-gray-900" />
          </div>
          <div>
            <div className="text-xs text-gray-300 leading-tight">{currentAgent.name}</div>
            <div className="text-xs text-gray-600 leading-tight">{currentAgent.shiftStart}–{currentAgent.shiftEnd}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
