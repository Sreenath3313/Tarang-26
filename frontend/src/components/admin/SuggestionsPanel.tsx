import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Lightbulb, Zap, Users, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function SuggestionsPanel() {
  const suggestions = [
    {
      id: 1,
      icon: Zap,
      iconColor: 'text-amber-500',
      bgColor: 'bg-amber-100 dark:bg-amber-900/30',
      title: 'Optimize Library Energy Usage',
      description: 'Energy consumption in the Main Library is unusually high between 2 AM - 5 AM despite <5% occupancy. Consider dimming lights and reducing HVAC in unused wings.',
      action: 'Review Schedule'
    },
    {
      id: 2,
      icon: Users,
      iconColor: 'text-emerald-500',
      bgColor: 'bg-emerald-100 dark:bg-emerald-900/30',
      title: 'Rebalance Hostel Allocation',
      description: 'North Hall is at 95% occupancy while West Wing is at 45%. Reallocating incoming exchange students could balance facility load and improve student experience.',
      action: 'Suggest Layout'
    },
    {
      id: 3,
      icon: Lightbulb,
      iconColor: 'text-emerald-500',
      bgColor: 'bg-emerald-100 dark:bg-emerald-900/30',
      title: 'Intervene in Computer Science',
      description: 'The CS department shows a 15% WoW increase in Critical Risk assessments. Consider assigning extra counselor hours or scheduling a wellness seminar.',
      action: 'Notify Department Head'
    }
  ];

  return (
    <Card className="h-full border-t-4 border-t-emerald-500">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Lightbulb className="mr-2 h-5 w-5 text-emerald-500" />
          Automated AI Suggestions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {suggestions.map((suggestion) => (
            <div key={suggestion.id} className="group relative rounded-xl border p-4 hover:bg-gray-50 transition-colors dark:border-gray-800 dark:hover:bg-gray-900/50">
              <div className="flex gap-4">
                <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${suggestion.bgColor}`}>
                  <suggestion.icon className={`h-5 w-5 ${suggestion.iconColor}`} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{suggestion.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{suggestion.description}</p>
                  <Button variant="outline" size="sm" className="w-full sm:w-auto mt-2">
                    {suggestion.action} <ArrowRight className="ml-2 h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
