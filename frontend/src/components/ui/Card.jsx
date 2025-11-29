import clsx from 'clsx';

export default function Card({ children, className, ...props }) {
  return (
    <div className={clsx('bg-white dark:bg-gray-800 rounded-xl shadow-lg', className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return <div className={clsx('px-6 py-4 border-b dark:border-gray-700', className)}>{children}</div>;
}

export function CardBody({ children, className }) {
  return <div className={clsx('p-6', className)}>{children}</div>;
}
