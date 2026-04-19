import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookmarkCheck } from 'lucide-react';

export default function SavedLists() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-xl font-bold text-foreground">Listes sauvegardées</h2>
      <Card className="shadow-card">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
            <BookmarkCheck className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">Aucune liste sauvegardée</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Sélectionnez des contacts depuis la vue Prospection et sauvegardez-les dans une liste pour un suivi personnalisé.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}