// The keys follow the curated sitemap order. Keep place names in the scoring model unchanged.
const vatican = ['Vatican Museums directions','https://www.museivaticani.va/content/museivaticani/en/info/come-raggiungerci.html'];
const market = ['Testaccio Market hours (Italian)','https://www.mercatoditestaccio.it/info/'];

module.exports = {
  'rome/prati-vs-monti': {
    title: 'Prati vs Monti, Rome | Vatican or Colosseum on foot?',
    summary: 'Choose Prati for an early Vatican Museums visit. Pick Monti if you want to walk to the Colosseum and come back for dinner near Piazza Madonna dei Monti.',
    question: 'Which ticket have you booked first?',
    stops: [
      ['Vatican morning','Map the walk to the museum entrance on Viale Vaticano. A hotel near St Peter’s Square can look ideal on a map while leaving you a walk around the Vatican walls. For Metro A, check Ottaviano and Cipro.',vatican],
      ['Ancient Rome on foot','Start at the Colosseum, continue to the Forum, then head back into Monti for a break. For a return by metro, check Colosseo on line B. Compare the walk back uphill before booking.', ['Colosseum entrances and transport','https://colosseo.it/en/how-to-get-here/']]
    ],
    tips: [
      ['Is Monti too noisy for a light sleeper?', 'Piazza Madonna dei Monti is a lively meeting spot. For an early night, ask whether the room faces the square or an inner courtyard. A hotel one street back can still put dinner within easy reach.'],
      ['Where should we stay with a pushchair?', 'In Prati, trace the route to your Vatican entrance. In Monti, check the last stretch from the Forum for steps. Ask whether the hotel lift starts at street level before choosing a room.'],
      ['What if we have tickets for both?', 'Give the earlier start priority. If both visits are in the afternoon, choose by where you want to spend the evening. No need to change hotels for a single sightseeing day.']
    ],
    extra: ['Piazza Madonna dei Monti','https://www.turismoroma.it/en/places/piazza-madonna-dei-monti']
  },
  'rome/testaccio-vs-prati': {
    title: 'Testaccio vs Prati, Rome | Food markets or Vatican days?',
    summary: 'Stay in Testaccio for market lunches and neighbourhood dinners. Pick Prati if your mornings revolve around the Vatican or you want access to Metro A.',
    question: 'What does your first morning look like?',
    stops: [
      ['Breakfast at the market','Use the Via Lorenzo Ghiberti entrance as your map pin. The market lists Monday to Saturday, 7 am to 3:30 pm. Go before lunch if you want time to browse the stalls. Individual traders may keep shorter hours.',market],
      ['An early museum slot','Check the route to the Vatican Museums entrance from the hotel door. Ottaviano and Cipro are the Metro A stops the museums recommend. Pick a hotel near the stop you will use again after sightseeing.',vatican]
    ],
    tips: [
      ['Is Testaccio worth it for a Sunday stay?', 'The market is closed on Sundays. If you arrive on Saturday evening and leave on Monday morning, choose Testaccio only if you also have a restaurant or another local stop in mind.'],
      ['Which works better with young children?', 'For a family that needs an afternoon nap, plan backwards from lunch. In Testaccio, map the walk home from the market. In Prati, check the return from the museum exit as well as the walk to the entrance.'],
      ['Can we stay in Prati and eat in Testaccio?', 'Yes. For a market visit, leave a full lunch window before closing. For dinner, check the trip back after your reservation ends. If you expect several late meals here, the shorter trip home may be worth staying in Testaccio.']
    ]
  },
  'berlin/kreuzberg-vs-mitte': {
    title: 'Kreuzberg vs Mitte | Where to stay in Berlin on a short trip',
    summary: 'Choose Mitte for mornings on Museum Island. Choose Kreuzberg if dinner and bars around Oranienstraße are the part of Berlin you want on your doorstep.',
    question: 'Would you rather walk to museums or walk home after dinner?',
    stops: [
      ['Dinner on Oranienstraße','Start your evening at Moritzplatz on the U8 and walk along Oranienstraße. If you already have a restaurant in mind, map your way back from its exact address. The street covers more ground than a single station pin suggests.', ['visitBerlin evening guide','https://www.visitberlin.de/en/going-out-oranienstrasse']],
      ['A day on Museum Island','Use the Altes Museum as your starting point and Museumsinsel as your U-Bahn stop. A room within walking distance makes it easier to split two museum visits around a long lunch.', ['Altes Museum transport and access','https://www.smb.museum/en/museums-institutions/altes-museum/plan-your-visit/']]
    ],
    tips: [
      ['Is Mitte always quieter than Kreuzberg?', 'The room matters. For a stay near Oranienstraße, ask about late venues below the window. In Mitte, check recent reviews for street or tram noise. A rear-facing room can change the decision.'],
      ['What if we are travelling with children?', 'For a museum day with a pushchair, check the lifts at the stations you plan to use and the accessible museum entrance. If your family returns for a midday break, count that second round trip when comparing hotels.'],
      ['Which is better for a first weekend in Berlin?', 'For two sightseeing mornings and one evening out, start with Mitte. If you have dinner plans in Kreuzberg both nights and only one museum booking, reverse that choice.']
    ]
  },
  'barcelona/el-born-vs-el-raval': {
    title: 'El Born vs El Raval | Where to stay in Barcelona',
    summary: 'Pick El Born for the Picasso Museum and walks around Carrer de Montcada. Pick El Raval for contemporary art at MACBA and access to Universitat station.',
    question: 'Which side of the old city fits your plans?',
    stops: [
      ['A Picasso morning','Use Carrer de Montcada 15–23 as your destination. The Picasso Museum lists Jaume I on metro line L4. Check the walk from there with bags as well as the walk from your room to the museum.', ['Picasso Museum directions','https://museupicassobcn.cat/en/plan-your-visit/getting-here']],
      ['Contemporary art near MACBA','Look around Plaça dels Àngels if MACBA is your first stop. Universitat serves L1 and L2, while Liceu serves L3. Compare the station that matches your arrival route before picking a hotel.', ['MACBA visitor information','https://www.macba.cat/en/plan-your-visit/']]
    ],
    tips: [
      ['Which area is quieter at night?', 'Check the room, especially around a square or a late terrace. Ask what is directly below the window and whether you can reserve a rear-facing room. Look for recent reviews from the same day of the week as your stay.'],
      ['Which is easier with a stroller and luggage?', 'Ask the hotel for the nearest car drop-off point and check the remaining walk. A short route from Jaume I or Universitat can be more useful than a taxi that leaves you several streets from the door.'],
      ['How do I compare two similarly priced rooms?', 'Map the return from your last dinner and the trip to your first timed entry. If one hotel saves you a transfer on both journeys, take that one. If the routes are similar, use room noise as the tie-breaker.']
    ]
  },
  'prague/mala-strana-vs-old-town': {
    title: 'Malá Strana vs Old Town | Where to stay in Prague',
    summary: 'Stay in Malá Strana for castle visits and mornings on the west bank. Pick Old Town for the Astronomical Clock and evenings around Old Town Square.',
    question: 'Which side of Charles Bridge should you sleep on?',
    stops: [
      ['The castle without the long climb','Take tram 22 to Pražský hrad. The castle lists a five-minute walk from that stop to the second courtyard. That estimate starts at the tram stop, so add the journey from your hotel.', ['Prague Castle routes','https://www.hrad.cz/en/prague-castle-for-visitors/how-to-get-to-castle']],
      ['Start at the clock','Use the Astronomical Clock at Old Town Hall as your meeting point. If you want to see the square before breakfast, look for a room a few streets away and leave the bridge crossing for later.', ['Prague City Tourism clock guide','https://prague.eu/en/old-town-astronomical-clock/']]
    ],
    tips: [
      ['Does staying in Malá Strana mean we can avoid hills?', 'No. The castle sits above the river. With a pushchair, check the path from your hotel to the tram and avoid planning a return down a staircase. Confirm step-free access for your particular route.'],
      ['Can we visit both sides in one day?', 'Yes. Start with the tram to the castle, work your way down through Malá Strana and cross Charles Bridge to Old Town. Stay on the Old Town side if you want to finish that walk near your room.'],
      ['Should I book a room right on Old Town Square?', 'For a view, ask which window actually faces the square. For an early bedtime, ask for a courtyard room and check recent comments about evening noise. A square-facing room can be a poor trade for a light sleeper.']
    ]
  }
};
