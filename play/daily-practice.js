/* Supplementary daily number and reading practice for the twelve entry years outside the founding logbook. */
(() => {
  "use strict";
  const ages=[5,6,7,8,9,11,12,13,14,15,16,17];
  const people=["Ari","Mina","Tao","Sol","Nia","Bo","Ivo","Lea","Oli","Paz","Milo","Uma"];
  const places=["Reed Bay","Lime Pier","Fern Cove","Seal Quay","Kite Point","Aster Bay","Oak Jetty","Coral Inlet","Heron Dock","Bell Cove","Elm Quay","Tern Pier"];
  const format=n=>String(Number(n.toFixed(3)));
  const problem=(domain,q,answer,unit,hint,work,picture="")=>({domain,q,answer,unit,hint,work,picture});
  const marks=(symbol,count)=>Array(count).fill(symbol).join(" ");
  const math={
    5:[
      ({u})=>problem("Counting","How many shells are in the basket?",u,"shells","Touch one shell each time you say a number.",Array.from({length:u},(_,i)=>i+1).join(" · ")+". The last number tells how many.",marks("🐚",u)),
      ({u,v})=>problem("Joining","One bird joins this flock. How many birds are here now?",u+1,"birds","Count the first flock. Move one number forward.",u+" birds and 1 more make "+(u+1)+".",marks("🐦",u)+"  +  🐦"),
      ({u})=>problem("Taking away","One apple rolls out of this basket. How many stay?",u-1,"apples","Cover one apple with your finger. Count the others.",u+" apples take away 1 leaves "+(u-1)+".",marks("🍎",u)),
      ({u,v})=>problem("Size and comparison","Which number tells how many are in the longer row?",Math.max(u,v),"buttons","Count each row separately before comparing.",u+" and "+v+" are the two counts. The longer row has "+Math.max(u,v)+".",marks("🔵",u)+"\n"+marks("🟡",v)),
      ({u})=>problem("Sharing","Give one cup to every bear. How many cups do you need?",u,"cups","Point to a bear and pretend to pass it one cup.",u+" bears each get one cup, so use "+u+" cups.",marks("🐻",u))
    ],
    6:[
      ({u,v})=>problem("Addition","How many lamps are on the two strings altogether?",u+v,"lamps","Count the first string, then count on for the second.",u+" + "+v+" = "+(u+v)+" lamps.",marks("💡",u)+"\n"+marks("💡",v)),
      ({u,v})=>problem("Difference","The red row is full. How many more counters does blue need to match red?",v,"counters","Pair a blue counter with each red counter. Count the unmatched red ones.",(u+v)+" − "+u+" = "+v+" more counters.",marks("🔴",u+v)+"\n"+marks("🔵",u)),
      ({u})=>problem("Place value","One tied bundle holds ten sticks. How many sticks are shown?",10+u,"sticks","Start at ten and count on for each single.", "10 + "+u+" = "+(10+u)+" sticks.","〔10〕  "+marks("│",u)),
      ({u})=>problem("Equal shares","Two friends share these strawberries equally. How many does each friend get?",u,"strawberries","Give the first strawberry to one friend, the next to the other, and repeat.",(u*2)+" ÷ 2 = "+u+" strawberries each.",marks("🍓",u)+"\n"+marks("🍓",u)),
      ({u})=>problem("Time","The boat leaves at "+u+" o’clock. A second boat leaves one hour later. Which hour is that?",u+1,"o’clock","Say the next hour after the first boat leaves.",u+" o’clock plus one hour is "+(u+1)+" o’clock.","⛵  "+u+":00   →   ⛵  ?")
    ],
    7:[
      ({n,u})=>problem("Addition","The reading tent has "+n+" visitors before lunch and "+u+" more arrive. How many visitors are there?",n+u,"visitors","Split the new arrivals into tens and ones if you cross a ten.",n+" + "+u+" = "+(n+u)+" visitors."),
      ({n,u})=>problem("Change","You have "+(n+u)+" tickets and give "+u+" to a friend. How many can you still use?",n,"tickets","Count back or find the missing addend.",(n+u)+" − "+u+" = "+n+" tickets."),
      ({u,v})=>problem("Equal groups",u+" teams each set out "+v+" flags. How many flags are used?",u*v,"flags","Sketch one row for each team.",u+" × "+v+" = "+u*v+" flags."),
      ({u,v})=>problem("Sharing",u*v+" beads are shared equally between "+u+" makers. How many beads per maker?",v,"beads","Use counters to fill one space for each maker at a time.",u*v+" ÷ "+u+" = "+v+" beads."),
      ({u,v})=>problem("Measuring","A ribbon starts at mark "+u+" on a centimetre ruler and ends at "+(u+v)+". How long is it?",v,"cm","Count the gaps between marks.",(u+v)+" − "+u+" = "+v+" cm.")
    ],
    8:[
      ({u,v})=>problem("Fractions","A mural has "+(4*u)+" squares. One quarter of them are blue. How many blue squares are there?",u,"squares","Divide the whole mural into four equal parts.",(4*u)+" ÷ 4 = "+u+" blue squares."),
      ({u,v})=>problem("Area","An exhibit floor is "+u+" tiles wide and "+v+" tiles long. How many square tiles cover it?",u*v,"tiles","Think of the floor as equal rows.",u+" × "+v+" = "+u*v+" tiles."),
      ({u,v})=>problem("Timetables","A ferry leaves at 09:"+String(u*5).padStart(2,"0")+" and arrives at 10:"+String(v*5).padStart(2,"0")+". How many minutes did it take?",60-u*5+v*5,"minutes","Count up to 10:00, then add the minutes after 10:00.",(60-u*5)+" + "+v*5+" = "+(60-u*5+v*5)+" minutes."),
      ({u,v,rem})=>problem("Packages","Put "+(u*v+rem)+" tickets in packets of "+v+". How many tickets are left after making every full packet?",rem,"tickets","Find the greatest whole multiple of the packet size below the ticket count.",u+" packets use "+u*v+" tickets. "+(u*v+rem)+" − "+u*v+" = "+rem+" left."),
      ({n,u})=>problem("Scale","Each picture on a trail graph represents "+u+" walkers. A row has "+n+" pictures. How many walkers does it show?",n*u,"walkers","Count groups of the same size for each picture.",n+" × "+u+" = "+n*u+" walkers.")
    ],
    9:[
      ({u,v})=>problem("Fraction of a batch","A tray holds "+(4*u)+" samples. Three quarters are for visitors. How many samples is that?",3*u,"samples","Find one quarter first.",(4*u)+" ÷ 4 × 3 = "+(3*u)+" samples."),
      ({u,v})=>problem("Turns","A robot turns right 90° then "+(v*5)+"° farther right. What is its total turn?",90+v*5,"degrees","Both turns are in the same direction.", "90 + "+(v*5)+" = "+(90+v*5)+" degrees."),
      ({u,v})=>problem("Decimal prices","A notebook costs "+format(u+0.25)+" credits and a map costs "+format(v+0.50)+". What is the total?",u+v+.75,"credits","Add whole credits, then add the hundredths.",format(u+.25)+" + "+format(v+.5)+" = "+format(u+v+.75)+" credits."),
      ({n,u})=>problem("Rates",u+" identical signal kits cost "+(n*u)+" credits. What does one cost?",n,"credits","Divide total cost by the number of kits.",n*u+" ÷ "+u+" = "+n+" credits per kit."),
      ({n,u})=>problem("Data","The three display trials lasted "+(n-u)+", "+n+" and "+(n+u)+" minutes. Find the mean duration.",n,"minutes","Add the three durations, then share their total equally.",n*3+" ÷ 3 = "+n+" minutes.")
    ],
    11:[
      ({n,u,v})=>problem("Ratio","A map uses "+u+" cm for "+(u*v)+" metres. How many metres does "+n+" cm represent?",n*v,"m","Find metres per centimetre first.",(u*v)+" ÷ "+u+" = "+v+" m/cm. Multiply by "+n+" for "+n*v+" m."),
      ({u,v})=>problem("Unit rate","A team packs "+u*v+" library kits in "+u+" minutes. What is its rate?",v,"kits/min","Compare the number packed with one minute.",u*v+" ÷ "+u+" = "+v+" kits per minute."),
      ({n,u})=>problem("Shares","A display has "+(5*n)+" voting counters. Three fifths support the new layout. How many support it?",3*n,"counters","Find one fifth, then take three parts.",5*n+" ÷ 5 × 3 = "+3*n+" counters."),
      ({n,u})=>problem("Signed change","The tank marker starts "+u+" cm below zero and rises "+n+" cm. What signed height does it reach?",n-u,"cm","Draw a number line. Start on the negative side and move upward.", "−"+u+" + "+n+" = "+(n-u)+" cm."),
      ({u,v})=>problem("Geometry","A square stage has sides of "+u+" m. Add a "+v+" m by "+u+" m rectangle along one edge outside it. What is the combined area?",u*u+v*u,"m²","Work out both non-overlapping areas.",u+"² + "+v+" × "+u+" = "+(u*u+v*u)+" m².")
    ],
    12:[
      ({u,v})=>problem("Proportion",u+" identical printers take "+v*2+" hours to finish a batch together. With twice as many at the same individual rate, how long will the batch take?",v,"hours","Total printer-hours stay constant in this model.",u+" × "+(v*2)+" ÷ "+(u*2)+" = "+v+" hours."),
      ({n,u})=>problem("Percentage","The "+(n*10)+"-credit studio fund increases by "+(u*10)+"%. How many extra credits does it receive?",n*u,"credits","Find ten percent of the fund and scale it.",n*10+" × "+u*10+" / 100 = "+n*u+" extra credits."),
      ({n,u,v})=>problem("Budget inequality","Entry costs "+u+" credits. Each activity costs "+v+" more. With "+(u+n*v+1)+" credits, how many complete activities can you buy?",n,"activities","Subtract entry first. Only whole activities fit.",(u+n*v+1)+" − "+u+" = "+(n*v+1)+". Divide by "+v+" and round down to "+n+"."),
      ({u,v})=>problem("Probability","A spinner has "+(u+v)+" equal sectors, "+u+" green and "+v+" gold. In "+(u+v)*10+" spins, how many green outcomes would you expect?",u*10,"green outcomes","Multiply the number of spins by the green fraction.",(u+v)*10+" × "+u+"/"+(u+v)+" = "+(u*10)+" expected green outcomes."),
      ({n,u,v})=>problem("Equations","An island thermometer reads "+(2*n+v)+" after its display doubles the actual temperature and adds "+v+". What was the actual temperature?",n,"°C","Reverse the offset before reversing the scale factor.","("+ (2*n+v)+" − "+v+") ÷ 2 = "+n+"°C.")
    ],
    13:[
      ({n,u,v})=>problem("Linear models","Boat A charges "+(u*n)+" credits plus "+v+" per rider. Boat B charges "+(u+v)+" per rider. At how many riders do their total costs match?",n,"riders","Find how much faster B's charge grows per rider.",(u*n)+" ÷ ("+(u+v)+" − "+v+") = "+n+" riders."),
      ({u,v})=>problem("Scientific scale","Each strip is "+u+" mm wide. Place "+v*10+" strips edge to edge. What total width is that in centimetres?",u*v,"cm","Convert the total mm into cm at the end.",u+" × "+v*10+" ÷ 10 = "+u*v+" cm."),
      ({n,u})=>problem("Expected value","A random design test pays "+(u*4)+" tokens on one of four equally likely outcomes and zero otherwise. What is the expected payout per trial?",u,"tokens","Weight each payout by its probability.",u*4+" × 1/4 + 0 × 3/4 = "+u+" tokens."),
      ({n,u})=>problem("Percentage change","A model route served "+(n*10)+" visitors. The next trial served "+(n*(10+u))+". What was the percentage increase?",u*10,"%","Divide the increase by the original count.",(n*u)+" ÷ "+n*10+" × 100 = "+u*10+"%."),
      ({u})=>problem("Right triangles","A rectangular sail has perpendicular edges of "+(u*3)+" and "+(u*4)+" m. What is its diagonal?",5*u,"m","Square the two legs, add, then take the square root.","√("+Math.pow(3*u,2)+" + "+Math.pow(4*u,2)+") = "+5*u+" m.")
    ],
    14:[
      ({n,u,v})=>problem("Simultaneous constraints","An event sold "+(n+u)+" tickets. Adults paid 3 credits and children paid 1, giving "+(3*n+u)+" credits. How many adult tickets were sold?",n,"adult tickets","Price every ticket at 1 credit, then explain the remaining revenue.","("+ (3*n+u)+" − "+(n+u)+") ÷ 2 = "+n+" adult tickets."),
      ({u,v})=>problem("Scale and area","A prototype panel of area "+v+" cm² is enlarged by a linear factor of "+u+". What is the new area?",v*u*u,"cm²","Area changes in two dimensions.",v+" × "+u+"² = "+v*u*u+" cm²."),
      ({n,u,v})=>problem("Measurement bounds","A strip is specified as "+(n*10)+" mm with an allowed deviation of ±"+u+" mm. What is the smallest acceptable measurement?",n*10-u,"mm","Start at the target and move down by the tolerance.",n*10+" − "+u+" = "+(n*10-u)+" mm."),
      ({u,v})=>problem("Experimental probability","A classifier missed "+u+" labels among "+(20*u)+" test cards. If that rate holds, how many misses would you expect on "+(v*20)+" cards?",v,"misses","Apply the observed error fraction to the proposed test size.",u+"/"+(20*u)+" × "+(20*v)+" = "+v+" expected misses."),
      ({n,u,v})=>problem("Cost model","Each of "+n+" kits sells for "+(u+v)+" credits and uses "+u+" credits of material. The fixed stall hire is "+v+" credits. What remains after these costs?",(n-1)*v,"credits","Calculate contribution per kit before subtracting the one-off hire.",n+" × ("+(u+v)+" − "+u+") − "+v+" = "+(n-1)*v+" credits.")
    ],
    15:[
      ({n,u,v})=>problem("Conditional rates","Of "+(u*10)+" flagged cards, "+(u*v)+" actually have a print fault. An additional "+n+" faulty cards were never flagged. What percentage of flagged cards have a fault?",10*v,"%","Use only flagged cards as the denominator.",u*v+" ÷ "+u*10+" × 100 = "+v*10+"%. The missed cards belong outside this denominator."),
      ({n,u,v})=>problem("Controlled differences","A pilot site's attendance rose by "+(n+u)+" while a comparison site's rose by "+u+" over the same period. What is the difference between the changes?",n,"visits","Subtract the comparison change from the pilot change.",(n+u)+" − "+u+" = "+n+" visits."),
      ({n,u,v})=>problem("Weighted totals","The store sends "+n+" small kits at "+u+" credits each and "+v+" large kits at "+(u+2)+" each. What is the total cost?",n*u+v*(u+2),"credits","Multiply each count by its own price before adding.",n+" × "+u+" + "+v+" × "+(u+2)+" = "+(n*u+v*(u+2))+" credits."),
      ({u,v})=>problem("Repeated growth","A simulated audience starts at "+(u*100)+" and grows by 10% in each of two rounds. How large is it after round two?",u*121,"viewers","Apply the second increase to the already increased audience.",u*100+" × 1.1 × 1.1 = "+u*121+" viewers."),
      ({n,u,v})=>problem("Sensitivity","A cost model is C = "+u+"x + "+n+". What increase in cost does the model predict when x rises by "+v+" units?",u*v,"credits","Compare the model at x and x plus the change. The fixed term cancels.",u+" × "+v+" = "+u*v+" extra credits.")
    ],
    16:[
      ({n,u,v})=>problem("Residuals","A model predicts "+(n+u)+" visits per day. The observer records "+n+". What is the signed residual, observed minus predicted?",-u,"visits","Keep the order of the subtraction.","Observed − predicted = "+n+" − "+(n+u)+" = −"+u+"."),
      ({n,u,v})=>problem("Weighted mean","A group of "+u+" trials averaged "+n+" min. A group of "+(2*u)+" trials averaged "+(n+3*v)+" min. What is the combined mean?",n+2*v,"min","Weight the group means by their trial counts.","("+u+" × "+n+" + "+2*u+" × "+(n+3*v)+") ÷ "+(3*u)+" = "+(n+2*v)+" min."),
      ({n,u,v})=>problem("Worst-case bounds","Two sections measure "+n+" ± "+u+" cm and "+(n+v)+" ± "+v+" cm. What is the highest possible combined length?",2*n+u+2*v,"cm","Use the high endpoint of each section.","(" + n+" + "+u+") + ("+(n+v)+" + "+v+") = "+(2*n+u+2*v)+" cm."),
      ({n,u,v})=>problem("Flow capacity","Two service stations in series handle "+(n+u)+" and "+n+" cases per hour. If "+(n+v)+" cases arrive per hour and no queue empties, how many cases accumulate in "+u+" hours?",u*v,"cases","The slower station limits completed cases per hour.",u+" × ("+(n+v)+" − "+n+") = "+u*v+" cases."),
      ({n,u,v})=>problem("Expected delay cost","In a planning model, a delay happens one day in four. It would cost "+(4*n)+" credits that day. The other days cost zero. What is the expected delay cost per day?",n,"credits","Weight both possible costs by their probabilities.","0.25 × "+4*n+" + 0.75 × 0 = "+n+" credits.")
    ],
    17:[
      ({n,u,v})=>problem("Break-even sensitivity","A prototype costs "+(n*u)+" credits to set up. It returns "+(u+v)+" per use and costs "+v+" per use to run. How many uses recover the setup cost?",n,"uses","Separate fixed costs from the contribution of each use.",n*u+" ÷ ("+(u+v)+" − "+v+") = "+n+" uses."),
      ({n,u,v})=>problem("Conditional sampling","A survey has equal-sized morning and evening samples. Morning demand is "+(n*2)+"%, and evening demand is "+(n*2+v*3)+"%. The intended population is one third evening. What is the population-weighted estimate?",n*2+v,"%","Use weights two thirds and one third for the actual population.","(2 × "+n*2+" + "+(n*2+v*3)+") ÷ 3 = "+(n*2+v)+"%."),
      ({n,u,v})=>problem("Finite differences","A simulator uses C(x) = x² + "+u+"x + "+n+". What extra cost does the next run add when output increases from "+v+" to "+(v+1)+" units?",2*v+1+u,"credits","Calculate C(x + 1) minus C(x).","The difference is 2x + 1 + "+u+"; at x = "+v+" it is "+(2*v+1+u)+" credits."),
      ({n,u,v})=>problem("Replication planning","At "+n+" observations the estimated standard error is "+u+" units. Assuming independent observations and the same variance, how many observations are needed to halve the standard error?",4*n,"observations","Standard error scales as one over the square root of sample size.","Halving the error needs four times as many independent observations: 4 × "+n+" = "+4*n+"."),
      ({n,u,v})=>problem("Scenario weighting","A panel assigns probability 0.25 to a saving of "+(4*u)+" credits, 0.5 to a saving of "+(2*n)+" and 0.25 to a loss of "+(4*v)+". What is the expected net saving?",u+n-v,"credits","Enter the loss with a negative sign before weighting.", "0.25 × "+(4*u)+" + 0.5 × "+2*n+" − 0.25 × "+4*v+" = "+(u+n-v)+" credits.")
    ]
  };
  // Each original source has two reading tasks. Names, objects and field data change with the edition.
  const reading={
    5:[
      "Story|{p} finds a {thing}. {q} holds out a bag. Plop! The {thing} is inside.|Where is the {thing} at the end?~In the bag. I can point to the bag.|Who holds the bag?~{q} holds it.",
      "Sounds|Knock, knock! {p} taps the door. {q} whispers, “Come in.”|Make the sound at the door.~I can tap twice and say “knock, knock.”|Who speaks softly?~{q} whispers. I can use a quiet voice.",
      "Observation|A {animal} sits on a rock. A wave comes in. The {animal} hops up.|What moves in from the sea?~The wave comes in.|Show what the animal does last.~I can point up or make a little hop.",
      "Directions|“First get the cup. Then get the spoon,” says {p}. {q} runs to the shelf.|What should {q} pick up first?~The cup comes first.|What does {q} need after the cup?~A spoon. I can pretend to stir.",
      "Picture words|{p} paints a {colour} flag. {q} draws a star on it. Their flag flaps over the boat.|What mark did {q} add?~A star. I can draw it in the air.|Which word tells how the flag moves?~“Flaps.” I can flap my hands."
    ],
    6:[
      "Story sequence|{p} packs a {thing} in a box. At {bay}, {q} lifts the lid. “There it is!” says {q}.|What happens before {q} opens the box?~{p} puts the {thing} inside.|Who finds the {thing} at {bay}?~{q} does. The words say {q} lifts the lid.",
      "Instructions|The puppet's tag says, “Fold the card. Write your name. Clip it on.” {p} has just written a name.|What comes next?~Clip the tag on.|Which instruction changes the shape of the card?~“Fold the card.”",
      "Observation|A {animal} left marks in damp sand. {p} drew the marks. Later the tide covered them. The drawing stayed dry.|What still shows the marks?~The drawing does.|Why can {q} no longer point to the marks in the sand?~The tide covered them.",
      "Spoken language|“Can I have a turn?” asks {p}. “Yes, when this song ends,” says {q}. The bell is still ringing.|Who is waiting?~{p} asked for a turn.|When did {q} say it would be time?~When the song ends.",
      "Signs|At {bay} one sign shows a cup and says DRINK. A second shows a book and says READ. {p} wants a story.|Which sign should {p} follow?~The book sign. It says READ.|What picture would help someone who cannot read DRINK yet?~A cup or a glass of water."
    ],
    7:[
      "Narrative|{p} carried a {thing} down to {bay}. A board creaked. {p} stopped, looked, and took the wide path instead.|Which detail explains why {p} changed direction?~The creaking board made {p} stop and look.|Retell the decision in two steps.~{p} heard the board. Then {p} chose the wide path.",
      "Field note|{p} wrote, “I counted {u} birds beside the reeds. I heard another call beyond the wall.” The wall blocked the view.|What did {p} see directly?~{u} birds beside the reeds.|Can the note tell exactly how many birds called?~No. A call was heard beyond the wall, but its maker was hidden.",
      "Directions|To find the print room at {bay}, pass the bell. Stop at the {colour} door before the stairs. If you reach the stairs, you have gone too far.|Which landmark shows someone has gone too far?~The stairs.|What detail helps choose the correct door?~Its {colour} colour and its place before the stairs.",
      "Poetry|“Tap, tap on the tin roof. / Soft feet cross the room.” {q} drew a noisy roof and a quiet floor.|Which repeated word makes a beat?~“Tap” sounds twice.|Which words support the quiet part of {q}'s picture?~“Soft feet” suggests gentle steps.",
      "Record|The {bay} lending card lists a {thing}, borrowed by {p} on Monday and returned on Thursday. {q} signed under “received”.|Who borrowed the object?~{p} is named on the borrowing line.|What evidence shows someone checked it back in?~The return day and {q}'s signature under “received”."
    ],
    8:[
      "Fiction|{p} tucked the {thing} into a pocket before stepping on stage at {bay}. When the curtain rose, a hand kept returning to that pocket.|What suggests the object matters to {p}?~{p} keeps touching the pocket holding it.|Give one possible feeling and the detail that suggests it.~{p} may feel nervous because the hand returns to the pocket when the curtain rises.",
      "Measurement note|{q} measured the same ribbon twice. The first reading was {n} cm. The next was {b} cm. “I lined one end up with the ruler's edge the first time,” reads the note.|Which detail identifies a possible measurement mistake?~The ruler's edge can differ from its zero mark.|Write a fair instruction for a third reading.~Place the same ribbon end at the zero mark and read the other end.",
      "Map key|The {bay} map uses a dot for a bench and a circle for a shelter. A visitor said, “Both look round on my small screen.”|What problem did the visitor notice?~On a small screen the two symbols look alike.|Propose a revision and connect it to the comment.~Use a square for the shelter so its outline differs from the bench dot.",
      "History|A sketch shows {bay}'s old landing. A later letter says, “We built a higher step after the flood.” The sketch has no date.|Which source gives a reason for the new step?~The letter connects the higher step with the flood.|Why is the sketch hard to place on a timeline?~It has no date; its position relative to the flood is unclear.",
      "Performance|In rehearsal {p} tapped a pattern and turned away. {q} missed the final cue. For the next run {p} faced the group and raised a {colour} card.|What changed between rehearsals?~{p} faced the group and raised a card.|What observation would show the new cue helped?~Record whether {q} joins on the final beat on the second run."
    ],
    9:[
      "Museum label|The label at {bay} reads “Brass handle, two scratches, maker unknown.” A visitor added, “It must have belonged to a sailor.”|Which part is a claim about the owner?~The visitor's sentence says it belonged to a sailor.|Name evidence that could support the visitor's claim.~A dated ownership record linking this particular handle to a sailor.",
      "Rules|Two game cards say “take one token” and “take a token from each neighbour.” {p} and {q} used different cards in the same round.|Why can the scores differ even if both players followed a rule?~The cards award different numbers of tokens.|Write a repair a new pair can test.~Give both players the same version, identify it on the log and repeat the round.",
      "Exhibit test|At {bay}, {u} visitors used a large arrow and {v} used a spoken cue. The guide recorded the first turn each visitor took, but no finish times.|What outcome can this record help compare?~How often each group took the intended first turn, if the turns are counted.|Could this log show which group finished sooner?~No finish times were collected.",
      "Source comparison|{p}'s notebook says the {colour} sign was hard to see at dusk. A midday photo shows its letters clearly. Both describe the same wall.|Why can the two accounts both be accurate?~They describe different lighting conditions.|Design a comparison that addresses the disagreement.~Photograph the same wall and distance at midday and dusk, then compare legibility.",
      "Design brief|The {bay} signal brief says, “Light when pressed. Go dark when released.” {q}'s report says only “it lit on the first press”.|Which part of the brief is still untested?~The light going dark on release.|Write a test record that would cover both states.~Record “pressed: lit” and “released: dark” after trying each state."
    ],
    11:[
      "Public notice|The {bay} route notice says, “If you use wheels, enter through the courtyard; step-free access starts there.” Its map shows stairs at the pier.|Who is directly addressed and by which phrase?~People using wheeled access are addressed by “if you use wheels”.|Which additional detail would help someone arriving at the pier?~A marked step-free route from the pier to the courtyard.",
      "Interview|At {bay}, {p} says the new sign “made the first turn clear”. {q} says “I could follow it until the second landing”. Both walked the same route.|What do the two accounts jointly support?~The start was navigable, while the second landing may need another cue.|Which claim would go beyond these interviews?~That every visitor could finish the route without help.",
      "Trial log|In the {bay} packing log, team A lists {u} completed boxes; team B lists {v}. Each wrote a different finishing time but neither recorded a starting time.|Why is a speed comparison unsupported?~The length of each work period is unknown.|What two quantities would make a rate comparable?~Completed boxes and elapsed minutes measured for each team.",
      "Archive|An undated {bay} postcard shows a crane near the library site. A dated council minute approves payment for a crane rental. Neither names the machine in the photograph.|Can the minute date the postcard exactly?~It dates a rental, but it does not identify the pictured crane.|What link would strengthen the match?~A dated inventory with a visible machine marking matching the photo.",
      "Persuasion|{p}'s proposal says, “Our quiet table deserves space because four visitors asked for somewhere to concentrate.” The requests came from one morning tour.|Which words give a reason for the proposal?~“Four visitors asked” supplies evidence of demand.|What qualification would make the proposal more precise?~Name the morning tour and ask whether other groups report the same need."
    ],
    12:[
      "Systems report|The {bay} room log shows the fan ran during the hottest hour. {p} writes, “The fan caused the high reading.” The control starts the fan whenever the room warms.|Give another explanation for the overlap.~The room warmed first and triggered the fan.|Which timestamps would help decide the sequence?~Record when the temperature crossed the threshold and when the fan started.",
      "Planning memo|One {bay} supplier promises delivery “within three days of dispatch”. A second promises “within three days of ordering”. The event date is fixed.|Why are the promises not yet comparable?~The first countdown starts at dispatch and leaves the pre-dispatch wait unknown.|Which clarification would help the buyer?~Ask the first supplier for the maximum time from order to dispatch.",
      "Ecology model|The {bay} river diagram assumes all upstream withdrawals stay fixed. A second diagram adds a new user. The second predicts less water at the pier.|Which changed assumption could explain the outputs?~The second diagram adds an upstream withdrawal.|Name an observation that could test the model.~Measure downstream flow before and after changes in recorded upstream withdrawals.",
      "Survey|A {bay} guide asked the first {u} arrivals about the early boat. All were already waiting when the door opened. The headline says “Residents prefer early departures.”|Who was missing from the sample?~People who arrived later or did not use that boat.|Write a narrower claim the observations could support.~The surveyed early arrivals reported their own preference; later residents were not surveyed.",
      "Historical accounts|{p}'s diary calls a new bridge “a relief”. A carrier's invoice from the same week charges extra for the approach road. Neither source disputes that the bridge opened.|Which two perspectives appear?~A traveller values the crossing; a carrier records a cost.|What further source would help compare effects?~Journey times and transport invoices from before and after opening."
    ],
    13:[
      "Product test|At {bay}, a sign classifier was trained on bright cards. Its first test reused {u} training cards. {q} proposes a fresh batch photographed in shade.|What weakness does reusing training cards introduce?~Familiar examples can overstate generalisation to unseen cards.|What would the shaded batch test differently?~Performance on unseen cards under changed lighting; separate those changes in later tests.",
      "Contract wording|Offer A at {bay} includes setup and charges per print. Offer B waives setup but charges more per print. {p} calls B “cheaper” after ordering one print.|Why does one order size matter?~A fixed fee and different per-print rates can change the cheaper offer as volume grows.|What would make the claim testable?~State both fee schedules and compare total price at specified print counts.",
      "Wave signal|The {bay} log says a shallow tray and deep tray produced different ripples. The shallow tray was tapped softly and the deep tray sharply.|Why is the depth explanation uncertain?~Both depth and tap strength changed.|Describe a follow-up that separates the explanations.~Keep the tap and tray type fixed, vary depth, and repeat the measurements.",
      "Editorial choice|A {bay} review says “only {u} jammed” while the test report says “{u} jams required a restart”. Neither document gives the number of attempts.|How does “only” frame the finding?~It treats the count as small before the reader knows the number of opportunities.|What denominator should an editor request?~The total comparable attempts, with the restart rule defined.",
      "Access log|{q} recorded a participant saying “I found the arrow” before reaching the wrong gate. The trial log records the gate selected, not the time spent.|What distinction should the designer preserve?~Seeing an arrow differs from interpreting its destination correctly.|Which evidence could test whether the legend caused the error?~Ask the participant to interpret the legend, then repeat with a revised legend and the same route."
    ],
    14:[
      "Public claim|A {bay} display reports fewer missed turns after new signs were installed. The same week a steward began offering directions. The display credits the signs alone.|Identify a competing explanation.~The steward's directions could also reduce missed turns.|Design a comparison that targets the signs' contribution.~Compare similar sessions with the same steward policy and different sign versions.",
      "Uncertainty|At {bay}, group A reported a length rounded to the nearest centimetre. Group B reported a finer number from the same printed ruler without describing their method.|Why are extra decimal places insufficient evidence of precision?~The scale and reading method limit what can be resolved.|What belongs in a methods note?~State the ruler divisions, alignment, repeat readings and rounding rule.",
      "Sampling|{p} surveyed {u} workshop volunteers who came to a weekend session. The report generalises their answers to all weekday users of {bay}.|Identify the coverage gap.~People unable or unwilling to attend the weekend workshop are unrepresented.|How would you extend recruitment?~Sample weekday users across different sessions and record nonresponse.",
      "Stakeholder account|The {bay} model saves floor space. A technician praises faster setup; a visitor reports that labels are now above their sightline. Both tried the same design.|Why would averaging the comments hide important information?~Setup speed and label access are different outcomes for different users.|Write one requirement tied to the visitor's evidence.~A seated visitor at the test position must be able to read the labels.",
      "Graph caption|Graph A at {bay} starts its vertical scale near the smallest reading. Graph B starts at zero and uses the identical points. A presenter calls A a “much larger change”.|Which part actually changed?~The axis range altered the visual size of the change.|What should a fair caption report?~The numerical change with units and the axis range used."
    ],
    15:[
      "Risk communication|The {bay} alert report gives the fraction of faulty labels that were flagged. A briefing describes it as the fraction of flagged labels that were faulty.|What was reversed?~The group in the denominator changed from faulty labels to flagged labels.|Which counts would settle both claims?~All faulty labels, all flagged labels, and the number in both groups.",
      "Causal evidence|The {bay} pilot line processed more cases after a redesign. During the same period demand rose and overtime was approved. A manager credits the layout.|Which alternative explanation is directly supported by the note?~Overtime could increase completed volume independently of the layout.|Which outcome would help separate capacity from demand?~Compare cases per staffed hour under similar demand and staffing.",
      "Missing data|The {bay} log drops sessions where the counter lost power. The largest crowds used the temporary circuit most often. The published mean excludes all missing sessions.|Why might the remaining mean be biased?~Missingness could be related to crowd size through the temporary circuit.|Describe a sensitivity check.~Bound the missing sessions using plausible crowd estimates and recalculate the mean.",
      "Competing values|{p} favours the route with the shortest average trip. {q} favours the route with the lowest delay on the busiest day. They use the same {bay} timetable.|What do the recommendations value differently?~Average performance versus protection against a busy-day delay.|What evidence would help the council choose between them?~The delay distribution and which groups face the worst delays on each route.",
      "Model transfer|A scoring rule was tuned on quiet {bay} afternoons. The sponsor wants it used at crowded evening events. The new context changes the mix of visitors and the lighting.|State a concrete transfer risk.~The rule may perform differently under different lighting or a different visitor mix.|What should a pre-launch check record?~Hold out evening sessions and compare errors by lighting and relevant visitor group."
    ],
    16:[
      "Reproducibility|A {bay} investigation says, “We timed a typical run and removed strange results.” Neither “typical” nor “strange” is defined. Two reviewers chose different runs.|Which ambiguity affects inclusion?~Both typicality and the exclusion rule allow different records to enter the analysis.|Rewrite the selection rule in a reproducible way.~Use the first ten complete runs in a stated time window and list predefined exclusion conditions.",
      "Aggregation|At {bay}, large sessions mostly used the newer route. Its combined mean delay exceeds that of the old route, though means within each session-size group are lower.|How can both statements hold?~Different mixes of session sizes can reverse an aggregate comparison.|What comparison would help a decision maker?~Report stratified estimates and a comparison standardised to one size distribution.",
      "Uncertainty|The {bay} estimate has a small sampling error under its model. Its instrument reads consistently high against a reference. The summary quotes only sampling error.|Which uncertainty is omitted?~Systematic measurement bias is separate from sampling variation.|What test would address the omission?~Calibrate against reference readings and quantify the offset across the operating range.",
      "Limit of evidence|{p} found the revision helped in all {u} volunteer trials at {bay}. An investor memo promises the same result in every new setting. No external site was included.|Write a defensible scope statement.~The revision helped in the observed volunteer trials at this site.|What design could examine transfer?~Predefine the outcome, recruit other sites and compare differences across settings.",
      "Decision threshold|The {bay} panel approved a model if its delay stayed below a pre-set limit. After seeing the results, the team moved the limit upward and reported a pass.|Why does the timing of the change matter?~A post-result threshold can be chosen to fit the outcome.|How should the revised pass be labelled?~Disclose the original failure and treat the new threshold as a prospective test for fresh cases."
    ],
    17:[
      "Capstone defence|A {bay} prototype beat its baseline in the same {u} sessions used to tune it. The defence slide calls this independent confirmation. A reviewer asks for the decision log.|Which wording must the team revise?~The sessions were used for tuning; they provide development evidence, not independent confirmation.|What comparison could provide independent evidence?~Freeze the design and baseline before evaluating them on a held-out set of sessions.",
      "Commission|The {bay} brief pays for faster loading but says nothing about access during loading. The pilot saves minutes and temporarily blocks the step-free route.|Which commissioning gap does the pilot expose?~The contract rewards speed without specifying continued access.|Propose a defensible acceptance condition.~Meet the time criterion while a separate test confirms an accessible route remains available throughout.",
      "Scenario analysis|The {bay} venture forecast assumes its largest buyer renews for two years. The buyer has only signed the first year. The team reports a single two-year surplus.|Which input should be treated as uncertain?~Second-year renewal has no signed commitment.|What would a transparent revision show?~Present renewal and non-renewal scenarios, state the assumption, and show the decision threshold.",
      "Audit trail|The {bay} archive contains a dated raw log, a revised table and a final chart. Two rows vanish between log and table. The methods section says “cleaned as needed”.|Which link in the evidence chain is missing?~There is no documented reason for the row exclusions or their effect.|Which amendment would let another team audit the result?~List the excluded row identifiers and reasons, preserve the raw file, and show a result with them included.",
      "External validity|At {bay}, volunteers used a prototype with a designer present. A partner plans unattended use elsewhere. The model assumes that all observed performance transfers.|What feature of the new setting challenges the assumption?~Designer assistance will be absent under unattended operation.|Specify a test that could change your recommendation.~Run a pre-agreed success and access test unattended at the partner site, then compare it with the assisted benchmark."
    ]
  };
  const things=["shell","button","leaf","bell","brush","spool","pebble","key","ribbon","stamp","bead","clip"];
  const animals=["puffin","crab","gull","frog","tern","seal pup","duck","heron"];
  const colours=["blue","green","orange","purple","yellow","red"];
  function lesson(age,week,day){
    if(!ages.includes(age)||!Number.isInteger(week)||week<1||week>34||!Number.isInteger(day)||day<1||day>5)return null;
    const index=(week-1)*5+day-1,stage=Math.floor((week-1)/12);
    const seed=age*1009+week*47+day*89;
    const range=age<=6?3+stage:4+stage;
    const u=(age===5?1:2)+(seed%range);
    let v=(age===5?1:2)+(Math.floor(seed/13)%range);
    if(v===u)v=(age===5?1:2)+(v-(age===5?1:2)+1)%range;
    const n=9+stage*4+((week*7+day*3+age)%11);
    const rem=1+(seed%(v-1||1));
    const c={u,v,n,rem,b:n+v,p:people[(week+day*3+age)%people.length],q:people[(week+day*3+age+5)%people.length],bay:places[(week+day+age)%places.length],thing:things[(week+day*2)%things.length],animal:animals[(week+day)%animals.length],colour:colours[(week+day)%colours.length]};
    const topic=(week-1+day-1)%5,sourceIndex=(week-1+2*(day-1))%5;
    const number=math[age][topic](c);
    const story=reading[age][sourceIndex].replace(/\{(\w+)\}/g,(_,k)=>String(c[k]));
    const [domain,passage,...asks]=story.split("|");
    const [prompt,example]=asks[(week+day+Math.floor(index/5))%asks.length].split("~");
    return {number,source:{domain,passage,prompt,example},topic,sourceIndex};
  }
  function text(tag,content){const n=document.createElement(tag);if(content!==undefined)n.textContent=content;return n;}
  function action(caption,handler){const b=text("button",caption);b.type="button";b.addEventListener("click",handler);return b;}
  function disclosure(title,body){const d=text("details");d.append(text("summary",title),text("p",body));return d;}
  function styleOnce(){
    if(document.getElementById("daily-practice-style"))return;
    const node=text("style");node.id="daily-practice-style";
    node.textContent=`
.daily-practice{--d-ink:#1c4646;--d-muted:#45635c;--d-wash:#eef2df;color:var(--d-ink);border-top:2px solid #b8c5a9;margin:1rem 0;padding-top:1rem;font-family:inherit}.daily-practice h3{font-size:clamp(1.4rem,2.5vw,2.1rem);margin:.15em 0 .55em}.dp-alcoves{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(12px,2vw,26px)}.dp-math,.dp-reading{min-width:0;border-left:4px solid #94ae7e;padding:0 0 0 13px}.dp-reading{border-color:#cb9758}.dp-domain{font-size:.78rem;font-weight:800;color:var(--d-muted);margin:0}.daily-practice h4{font-size:1.12rem;line-height:1.3;margin:5px 0 8px}.dp-picture{font-family:system-ui, sans-serif;white-space:pre-line;letter-spacing:.07em;line-height:1.55;font-size:clamp(1.2rem,2vw,1.55rem);padding:9px 12px;border-radius:8px;background:var(--d-wash);margin:.4rem 0}.dp-options{display:flex;gap:7px;flex-wrap:wrap;align-items:center}.dp-options button{min-width:48px;min-height:48px;font-size:1.15rem;font-weight:bold;border-color:#7b9789}.dp-entry{display:flex;gap:7px;align-items:center;flex-wrap:wrap}.dp-entry label{display:flex;gap:5px;align-items:center;flex-wrap:wrap;font-size:.92rem}.dp-entry input{width:7em;min-height:42px;border-radius:5px;border:1px solid #779384;font:inherit;padding:5px}.dp-response{display:block;width:100%;font:inherit;min-height:62px;padding:7px;border:1px solid #97a693;border-radius:5px;background:#fffdf2}.dp-quote{border-left:2px solid #d4bc8b;margin:.6rem 0;padding:.4rem .75rem;background:#fbf1d7}.dp-feedback{min-height:1.3em;font-weight:700;font-size:.93rem}.dp-feedback[data-state=retry]{color:#87461f}.dp-feedback[data-state=right]{color:#256041}.daily-practice details{margin:.5rem 0}.daily-practice summary{cursor:pointer;font-weight:650}.daily-practice summary:focus-visible,.daily-practice :where(input,textarea,button):focus-visible{outline:3px solid #0076a1;outline-offset:2px}.daily-practice button{min-height:44px}.dp-audio{margin:0 0 .4rem}.dp-small{font-size:.87rem;color:var(--d-muted)}.dp-example{border-left:3px solid #b39361;padding-left:9px}.dp-source-tools{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.dp-source-tools button{font-size:.9rem}@media(max-width:720px){.dp-alcoves{grid-template-columns:1fr}.dp-math,.dp-reading{padding-left:9px}} `;
    document.head.append(node);
  }
  function hear(utterance,notice,age){
    if(!globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance){notice.textContent="A reading partner can read the words or count the pictures with you.";return;}
    try{const speech=new SpeechSynthesisUtterance(utterance);speech.lang="en";speech.rate=age<=6?.82:.94;
      speech.onerror=e=>{if(e.error!=="interrupted"&&e.error!=="canceled")notice.textContent="A reading partner can read these words aloud.";};
      speechSynthesis.cancel();speechSynthesis.speak(speech);
    }catch{notice.textContent="A reading partner can read these words aloud.";}
  }
  function numbersFor(answer,week,day){
    const start=Math.max(0,answer-1-((week+day)%2));
    const all=[start,start+1,start+2,start+3];const cut=(week+2*day)%4;
    return [...all.slice(cut),...all.slice(0,cut)];
  }
  function numberBench(number,age,week,day){
    const {q,unit,answer,hint,work,picture,domain}=number;
    const box=text("section");box.className="dp-math";box.append(text("p","Number work · "+domain),text("h4",q));box.firstChild.className="dp-domain";
    const msg=text("p");msg.className="dp-feedback";msg.setAttribute("role","status");
    if(age<=6){const sound=action("🔊 Hear the question",()=>hear(q+(picture?" The picture shows: "+pictureDescription(picture):""),msg,age));sound.className="dp-audio";box.append(sound);}
    if(picture){const pic=text("div",picture);pic.className="dp-picture";pic.setAttribute("role","img");pic.setAttribute("aria-label",pictureDescription(picture));box.append(pic);}
    const tips=disclosure("Give me a clue",hint),solution=disclosure("See the worked answer",work);solution.hidden=true;
    function check(raw){
      const typed=String(raw).trim().replace("−","-").replace(",",".");
      if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(typed)){msg.textContent="Enter a number first. The unit is already on the question.";msg.dataset.state="retry";return;}
      const hit=Math.abs(Number(typed)-answer)<1e-8;
      msg.textContent=hit?"Yes. "+format(answer)+" "+unit+".":(age<=6?"Have another go. "+hint:"Try a revision. "+hint);
      msg.dataset.state=hit?"right":"retry";solution.hidden=false;
    }
    if(age<=6){
      const controls=text("div");controls.className="dp-options";controls.setAttribute("role","group");controls.setAttribute("aria-label","Choose how many "+unit);
      numbersFor(answer,week,day).forEach(v=>{const b=action(String(v),()=>check(v));b.dataset.answer=String(v);controls.append(b);});box.append(controls);
    }else{
      const entry=text("div");entry.className="dp-entry";const label=text("label","Your answer");const inp=text("input");inp.type="text";inp.inputMode="decimal";inp.autocomplete="off";inp.setAttribute("aria-label","Answer in "+unit);label.append(inp,text("span",unit));
      const submit=action("Check",()=>check(inp.value));inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();check(inp.value);}});entry.append(label,submit);box.append(entry);
    }
    box.append(msg,tips,solution);return box;
  }
  function pictureDescription(picture){
    const name={"🐚":"shell","🐦":"bird","🍎":"apple","🔵":"blue counter","🟡":"yellow counter","🐻":"bear","💡":"lamp","🔴":"red counter","🍓":"strawberry","│":"single stick","⛵":"boat","〔10〕":"one bundle of ten sticks"};
    return picture.split("\n").map(line=>line.split(/\s+/u).filter(Boolean).map(x=>name[x]||x).join(", ")).join(". Next row: ");
  }
  function sourceBench(source,age){
    const {domain,passage,prompt,example}=source;
    const box=text("section");box.className="dp-reading";
    const label=text("p","Island reading · "+domain);label.className="dp-domain";
    const quotation=text("blockquote",passage);quotation.className="dp-quote";
    const notice=text("p");notice.className="dp-small";notice.setAttribute("role","status");
    const read=action("🔊 Hear the passage",()=>hear(passage+" "+prompt,notice,age));read.className="dp-audio";
    box.append(label,quotation,text("h4",prompt),read);
    if(age<=6){const help=text("p","Say it, point to it or act it out.");help.className="dp-small";box.append(help);}
    else{const lab=text("label","Your response (spoken or written)");lab.className="dp-small";
      const draft=text("textarea");draft.className="dp-response";draft.rows=2;draft.setAttribute("aria-label","Your optional written response");lab.append(draft);box.append(lab);}
    const tools=text("div");tools.className="dp-source-tools";const model=text("p",example);model.className="dp-example";model.hidden=true;
    const compare=action(age<=6?"I answered · show an example":"Compare with an example",()=>{model.hidden=!model.hidden;compare.setAttribute("aria-expanded",String(!model.hidden));compare.textContent=model.hidden?(age<=6?"I answered · show an example":"Compare with an example"):"Hide example";});
    compare.setAttribute("aria-expanded","false");tools.append(compare);box.append(tools,model,notice);return box;
  }
  function render(age,week,day){
    const a=Number(age),w=Number(week),d=Number(day);
    const data=lesson(a,w,d);if(!data)return null;
    styleOnce();
    const section=text("section");section.className="daily-practice";section.setAttribute("aria-label","Daily number and reading practice");section.append(text("h3","Daily practice"));
    const group=text("div");group.className="dp-alcoves";group.append(numberBench(data.number,a,w,d),sourceBench(data.source,a));section.append(group);return section;
  }
  if(typeof window!=="undefined")window.schoolDailyPractice=render;
  if(typeof module!=="undefined"&&module.exports)module.exports={lesson,ages,numbersFor,render};
})();
