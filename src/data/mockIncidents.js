// src/data/mockIncidents.js

export const MOCK_INCIDENTS = [
    {
      id: "INC-2845",
      type: "Flash Flood",
      severity: "High",
      status: "Dispatched",
      etaMinutes: 24,
      locationName: "Mailung Stream, Rasuwa",
      description: "Overflown bank flooding Trishuli-Somdang stretch near Mailung hydropower site.",
      // Hazard Incident Location (Flash Flood Site)
      coordinates: [28.0321, 85.2341],

      impactRadiusKm: 18,
      
      // Detour details configured to bypass the flood site completely
      detourRoute: {
        routeName: "Betrawati - Bogatyang - Kalikasthan Ridge Track",
        startCoordinate: [27.9620, 85.1820],     // South approach point (Betrawati area)
        waypoints: [[28.0410, 85.2750]],          // Eastern Ridge Bypass Waypoint
        reconnectCoordinate: [28.0950, 85.2480] // Safe reconnection point north on Pasang Lhamu Hwy
      },
  
      nearbyHospitals: [
        {
          id: "hosp-1",
          name: "Trishuli District Hospital, Nuwakot",
          distanceKm: 16.0,
          coordinates: [27.9100, 85.1500]
        },
        {
          id: "hosp-2",
          name: "Dhunche Hospital",
          distanceKm: 14.2,
          coordinates: [28.1100, 85.3000]
        }
      ],
  
      nearbyPoliceStations: [
        {
          id: "pol-1",
          name: "Kalikasthan Police Checkpost",
          distanceKm: 5.5,
          contact: "+977-10-540012",
          coordinates: [28.0120, 85.2500]
        },
        {
          id: "pol-2",
          name: "Dhunche District Police HQ",
          distanceKm: 13.8,
          contact: "+977-10-540100",
          coordinates: [28.1120, 85.2980]
        }
      ]
    },
    {
      id: "INC-2841",
      type: "Landslide",
      severity: "Critical",
      status: "En Route",
      etaMinutes: 18,
      locationName: "Sindhupalchok Highway Stretch",
      description: "Major debris flow blocking dual lane highway near Araniko stretch.",
      coordinates: [27.8100, 85.7200],
      impactRadiusKm: 10,
      
      detourRoute: {
        routeName: "Dolalghat - Bandipur Feeder Bypass",
        startCoordinate: [27.7600, 85.6900],
        waypoints: [[27.8300, 85.7800]],
        reconnectCoordinate: [27.8600, 85.7300]
      },
  
      nearbyHospitals: [
        {
          id: "hosp-3",
          name: "Sindhupalchok District Hospital",
          distanceKm: 11.4,
          coordinates: [27.8300, 85.7600]
        }
      ],
  
      nearbyPoliceStations: [
        {
          id: "pol-3",
          name: "Chautara Area Police Post",
          distanceKm: 8.2,
          contact: "+977-11-620022",
          coordinates: [27.7800, 85.7100]
        }
      ]
    }
  ];

  