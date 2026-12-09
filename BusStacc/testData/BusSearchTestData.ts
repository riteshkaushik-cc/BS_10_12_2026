export interface BusRoute {
  origin: string;
  originSuggestion: string;
  destination: string;
  destinationSuggestion: string;
  expectedOriginName?: string;
  expectedDestinationName?: string;
}

export const busSearchRoutes: BusRoute[] = [
  {
    origin: 'Bengaluru',
    originSuggestion: 'Bengaluru Karnataka',
    destination: 'Hyderabad',
    destinationSuggestion: 'Hyderabad Telangana',
  },
  {
    origin: 'Bengaluru',
    originSuggestion: 'Bengaluru Karnataka',
    destination: 'Chennai',
    destinationSuggestion: 'Chennai Tamil Nadu',
  },
  {
    origin: 'Mysore',
    originSuggestion: 'Mysore Site Seeing Karnataka',
    expectedOriginName: 'Mysore Site Seeing',
    destination: 'Bengaluru',
    destinationSuggestion: 'Bengaluru Karnataka',
  },
  {
    origin: 'Bengaluru',
    originSuggestion: 'Bengaluru Karnataka',
    destination: 'Mangalore',
    destinationSuggestion: 'Mangalore Bypass Karnataka',
    expectedDestinationName: 'Mangalore Bypass',
  },
  {
    origin: 'Pune',
    originSuggestion: 'Pune Maharashtra',
    destination: 'Bengaluru',
    destinationSuggestion: 'Bengaluru Karnataka',
  },
];
