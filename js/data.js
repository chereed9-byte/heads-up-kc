/* Sample data for the prototype. Every name, price, date and position here is made up.
   Replace these arrays with real feeds (see README). */

/* "Public safety" alerts help drivers slow down and leave room around officers and crews.
   k:"police" is the internal key. src:"official" marks notices announced by an agency. */
var alerts=[
 {id:1,cat:"Public safety",k:"police",title:"Speed enforcement area. Drive the limit.",where:"I-35 southbound near 75th St",mins:6,n:14},
 {id:2,cat:"Crashes",k:"crash",title:"Crash, right lane blocked",where:"I-70 eastbound at Blue Ridge Cutoff",mins:12,n:31},
 {id:3,cat:"Public safety",k:"police",title:"Officers directing traffic. Slow down and follow signals.",where:"Ward Pkwy & State Line Rd",mins:22,n:5},
 {id:4,cat:"Hazards",k:"hazard",title:"Debris in road",where:"I-435 northbound near Antioch",mins:35,n:9},
 {id:5,cat:"Public safety",k:"police",title:"Sobriety checkpoint. Expect delays.",where:"Westport Rd near Broadway",mins:48,n:19,src:"official"}];

/* c is a colour key: bad (red), warn (amber), good (green) */
var roads=[
 {n:"I-70",cat:"Backed up",d:"Downtown loop to Blue Ridge",c:"bad",mph:18,norm:55,tr:"Slowing",why:"Crash at Blue Ridge Cutoff"},
 {n:"I-35",cat:"Slow",d:"Main St to Shawnee Mission Pkwy",c:"warn",mph:38,norm:55,tr:"Clearing",why:"Slower traffic near 75th St"},
 {n:"I-435",cat:"Clear",d:"Antioch to State Line",c:"good",mph:62,norm:65,tr:"Steady",why:"Debris cleared"},
 {n:"I-29",cat:"Clear",d:"Downtown to KCI",c:"good",mph:58,norm:60,tr:"Steady",why:""},
 {n:"US-71",cat:"Slow",d:"Bruce R. Watkins Dr",c:"warn",mph:30,norm:50,tr:"Slowing",why:"Heavy volume near I-435"},
 {n:"I-670",cat:"Clear",d:"Downtown connector",c:"good",mph:44,norm:50,tr:"Clearing",why:"Earlier stall cleared"}];

var deals=[
 {kind:"deal",cat:"Restaurants",n:"Burnt Ends & Co.",a:"Crossroads, Kansas City, MO",d:"Half-off sliders at the bar",w:"Mon–Fri, 3–6 pm"},
 {kind:"deal",cat:"Restaurants",n:"Westport Wings",a:"Westport, Kansas City, MO",d:"$0.75 wings during any game",w:"Game days"},
 {kind:"deal",cat:"Restaurants",n:"Strawberry Hill Tacos",a:"Strawberry Hill, Kansas City, KS",d:"$3 tacos and $5 margaritas",w:"Tuesdays"},
 {kind:"deal",cat:"Grocery",n:"Hy-Vee",a:"Brookside, Kansas City, MO",d:"Fuel saver: 10¢ off per gallon with $50 spend",w:"This week"},
 {kind:"deal",cat:"Grocery",n:"Aldi",a:"Midtown, Kansas City, MO",d:"Holiday baking bundle, flour, sugar, butter under $10",w:"Through Dec 24"},
 {kind:"deal",cat:"Grocery",n:"Price Chopper",a:"State Ave, Kansas City, KS",d:"Whole chicken 99¢/lb with card",w:"Weekly ad"},
 {kind:"deal",cat:"Grocery",n:"Cosentino’s Market",a:"Downtown, Kansas City, MO",d:"Buy 2 get 1 on local hot sauces and rubs",w:"This weekend"},
 {kind:"deal",cat:"Clothing",n:"Legends Outlets",a:"Legends, Kansas City, KS",d:"Up to 60% off winter coats across outlet stores",w:"Through Dec 31"},
 {kind:"deal",cat:"Clothing",n:"Country Club Plaza",a:"Country Club Plaza, Kansas City, MO",d:"End-of-season markdowns at Plaza shops",w:"Weekends"},
 {kind:"deal",cat:"Clothing",n:"Crown Center Shops",a:"Crown Center, Kansas City, MO",d:"Buy one get one 50% off select sweaters",w:"This week"},
 {kind:"gas",cat:"Gas",n:"QuikTrip",a:"Troost Ave & E 63rd St, Kansas City, MO",p:2.49,ch:-4},
 {kind:"gas",cat:"Gas",n:"Phillips 66",a:"Prospect Ave & E Linwood Blvd, Kansas City, MO",p:2.55,ch:-2},
 {kind:"gas",cat:"Gas",n:"Shell",a:"State Ave & N 78th St, Kansas City, KS",p:2.61,ch:3},
 {kind:"gas",cat:"Gas",n:"Conoco",a:"Southwest Blvd & Summit St, Kansas City, MO",p:2.58,ch:0}];

var events=[
 {cat:"Convention Center",n:"Winter Auto & Home Show",v:"Kansas City Convention Center",a:"301 W 13th St, Kansas City, MO",w:"Jan 8–10",d:"Big expo hall event. Expect heavy parking downtown."},
 {cat:"Convention Center",n:"Regional Sports & Fitness Expo",v:"Kansas City Convention Center",a:"301 W 13th St, Kansas City, MO",w:"Jan 22–24",d:"Vendors, demos, and competitions."},
 {cat:"Lighting",n:"Plaza Lights",v:"Country Club Plaza",a:"Country Club Plaza, Kansas City, MO",w:"Nightly through mid-January",d:"The Plaza’s holiday lights stay on after the ceremony. Walk the loop."},
 {cat:"Lighting",n:"Crown Center Christmas Tree Display",v:"Crown Center",a:"Crown Center, Kansas City, MO",w:"Through Dec 31",d:"Giant tree plus the Ice Terrace next door."},
 {cat:"Concerts",n:"New Year’s Eve Countdown",v:"Power & Light District",a:"Power & Light District, Kansas City, MO",w:"Dec 31",d:"Street party, live music, midnight countdown."},
 {cat:"Family",n:"Holiday Train Display",v:"Union Station",a:"30 W Pershing Rd, Kansas City, MO",w:"Through Jan 3",d:"Model trains and kid activities."},
 {cat:"Free",n:"Holiday Lights Drive",v:"Legends, KCK",a:"Legends Outlets, Kansas City, KS",w:"Nightly",d:"Free to walk and look."}];

var spots=[
 {id:1,cat:"Chiefs",n:"Tailgate Lots, Arrowhead",a:"Arrowhead Stadium, Kansas City, MO",d:"Gates open early. Bring a grill and a folding table.",go:212},
 {id:2,cat:"Chiefs",n:"Power & Light District",a:"Power & Light District, Kansas City, MO",d:"Big screens, crowds spill into the street after a win.",go:148},
 {id:3,cat:"Chiefs",n:"Westport Watch Party",a:"Westport, Kansas City, MO",d:"Bars, patios, loud. Best for groups of friends.",go:97},
 {id:4,cat:"Royals",n:"Kauffman Stadium Lots",a:"Kauffman Stadium, Kansas City, MO",d:"Park early, walk the loop before first pitch.",go:64},
 {id:5,cat:"Sporting KC",n:"Match Day at Power & Light",a:"Power & Light District, Kansas City, MO",d:"Pre-game scarves and chants before the walk over.",go:41}];

var tips=[
 {id:1,cat:"Food",t:"Get burnt ends, then try a smoked plate somewhere that isn’t famous. The neighborhood spots hit harder.",by:"Dre, Northland",v:42},
 {id:2,cat:"Free",t:"Walk the Plaza fountains and Loose Park at golden hour. Costs nothing, looks great.",by:"Marisol, Midtown",v:31},
 {id:3,cat:"Music",t:"Jazz in the 18th & Vine district is the real KC move. Check venue calendars the week before.",by:"Terrell, East Side",v:27},
 {id:4,cat:"Neighborhoods",t:"Crossroads for First Fridays, Brookside for coffee, Westport for a loud night. Three different cities in one.",by:"Jess, Waldo",v:19}];

/* Approximate map positions as [lat, lng]. Sample only. */
var AL={1:[38.992,-94.693],2:[39.065,-94.485],3:[38.9955,-94.6075],4:[38.932,-94.64],5:[39.0527,-94.593]};
var LLN={
 "Burnt Ends & Co.":[39.0867,-94.5817],"Westport Wings":[39.052,-94.5985],"Strawberry Hill Tacos":[39.112,-94.62],
 "Hy-Vee":[39.0095,-94.5885],"Aldi":[39.056,-94.578],"Price Chopper":[39.113,-94.70],"Cosentino’s Market":[39.104,-94.582],
 "Legends Outlets":[39.1217,-94.823],"Country Club Plaza":[39.042,-94.5909],"Crown Center Shops":[39.0825,-94.5817],
 "QuikTrip":[39.0111,-94.5738],"Phillips 66":[39.0436,-94.5527],"Shell":[39.115,-94.735],"Conoco":[39.0825,-94.603],
 "Winter Auto & Home Show":[39.0966,-94.5873],"Regional Sports & Fitness Expo":[39.0952,-94.5852],"Plaza Lights":[39.0445,-94.5885],
 "Crown Center Christmas Tree Display":[39.0805,-94.5795],"New Year’s Eve Countdown":[39.0997,-94.5786],
 "Holiday Train Display":[39.0848,-94.5857],"Holiday Lights Drive":[39.1195,-94.821],
 "Tailgate Lots, Arrowhead":[39.0489,-94.4839],"Power & Light District":[39.1012,-94.5798],"Westport Watch Party":[39.0522,-94.597],
 "Kauffman Stadium Lots":[39.0517,-94.4803],"Match Day at Power & Light":[39.0972,-94.5775]};
