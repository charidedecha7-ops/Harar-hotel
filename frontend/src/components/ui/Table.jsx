import clsx from 'clsx';

export default function Table({ children, className }) {
  return (
    <div className="overflow-x-auto">
      <table className={clsx('w-full', className)}>{children}</table>
    </div>
  );
}

export function Thead({ children }) {
  return <thead className="bg-gray-50 dark:bg-gray-700">{children}</thead>;
}

export function Tbody({ children }) {
  return <tbody className="divide-y divide-gray-200 dark:divide-gray-700">{children}</tbody>;
}

export function Th({ children, className }) {
  return <th className={clsx('px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider', className)}>{children}</th>;
}

export function Td({ children, className }) {
  return <td className={clsx('px-4 py-3 text-sm text-gray-900 dark:text-gray-100', className)}>{children}</td>;
}

export function Tr({ children, className, onClick }) {
  return <tr className={clsx('hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors', onClick && 'cursor-pointer', className)} onClick={onClick}>{children}</tr>;
}
