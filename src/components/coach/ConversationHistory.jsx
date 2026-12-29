import React, { useState, useEffect } from 'react';
import { getCoachSessions, deleteCoachSession } from '@/services';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MessageSquare, GraduationCap, ClipboardCheck, Trash2 } from 'lucide-react';

const TYPE_META = {
  coach: { label: 'Coaching', icon: MessageSquare },
  guided_practice: { label: 'Guided practice', icon: GraduationCap },
  assessment_coaching: { label: 'Assessment coaching', icon: ClipboardCheck },
};

function formatDate(d) {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ConversationHistory({ onClose, onSelect }) {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    setSessions(getCoachSessions());
  }, []);

  const handleDelete = (session) => {
    deleteCoachSession(session.id);
    setSessions((prev) => prev.filter((s) => s.id !== session.id));
  };

  return (
    <Dialog
      open
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Past conversations</DialogTitle>
        </DialogHeader>
        {sessions.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No past conversations yet. Your Coach questions will appear here.
          </p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => {
              const meta = TYPE_META[s.type] || TYPE_META.coach;
              const Icon = meta.icon;
              return (
                <div
                  key={s.id}
                  className="flex items-center gap-2 pr-2 rounded-xl border border-border hover:bg-accent/50 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(s)}
                    className="flex flex-1 min-w-0 items-center gap-3 p-3 rounded-xl text-left"
                  >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{s.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {meta.label} · {formatDate(s.updated_date || s.created_date)}
                    </p>
                  </div>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(s)}
                    aria-label={`Delete conversation: ${s.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
