import { BrainCircuit } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2 px-2 py-4">
       <BrainCircuit className="h-7 w-7 text-primary" />
      <span className="font-headline text-lg font-bold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
        MailPilot AI
      </span>
    </div>
  );
}
