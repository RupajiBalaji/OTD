import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../core/theme/today_design.dart';

class TodayPlanner extends StatelessWidget {
  const TodayPlanner({super.key, required this.onPlan});

  /// A null choice opens the venue picker without replacing the occasion.
  final ValueChanged<String?> onPlan;

  @override
  Widget build(BuildContext context) {
    const ivory = TodayDesign.ivory;
    const gold = TodayDesign.gold;
    const espresso = TodayDesign.espresso;
    return ClipRRect(
      borderRadius: BorderRadius.circular(TodayDesign.radius),
      child: ColoredBox(
        color: espresso,
        child: Stack(
          children: [
            Positioned.fill(
              child: Image.network(
                TodayDesign.image,
                fit: BoxFit.cover,
                alignment: const Alignment(.5, -.5),
                excludeFromSemantics: true,
                errorBuilder: (_, __, ___) => const SizedBox.shrink(),
              ),
            ),
            const Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.bottomLeft,
                    end: Alignment.topRight,
                    colors: [Color(0xFF150F0A), Color(0xCC150F0A), Color(0x33150F0A)],
                    stops: [0, .55, 1],
                  ),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('THE DAILY EDIT', style: GoogleFonts.outfit(
                    color: gold, fontSize: 11, letterSpacing: 2.2, fontWeight: FontWeight.w600,
                  )),
                  const SizedBox(height: 24),
                  ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 245),
                    child: Text(TodayDesign.heading,
                      style: GoogleFonts.cormorantGaramond(
                        fontSize: 36, height: 1.04, color: ivory, fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text('Pick an occasion or start with a place.',
                    style: GoogleFonts.outfit(color: ivory, fontSize: 14),
                  ),
                  const SizedBox(height: 14),
                  TodayActions(onPlan: onPlan),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class TodayActions extends StatelessWidget {
  const TodayActions({super.key, required this.onPlan});
  final ValueChanged<String?> onPlan;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Wrap(
          spacing: 8,
          runSpacing: 4,
          children: [
            for (final choice in TodayDesign.shortcuts.entries)
              OutlinedButton(
                style: OutlinedButton.styleFrom(
                  foregroundColor: TodayDesign.ivory,
                  backgroundColor: Colors.black38,
                  side: const BorderSide(color: TodayDesign.gold),
                  shape: const StadiumBorder(),
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                  minimumSize: const Size.square(TodayDesign.touchTarget),
                ),
                onPressed: () => onPlan(choice.value),
                child: Text(choice.key),
              ),
          ],
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          style: FilledButton.styleFrom(
            foregroundColor: TodayDesign.espresso,
            backgroundColor: TodayDesign.ivory,
            minimumSize: const Size(0, 50),
            shape: const StadiumBorder(),
          ),
          onPressed: () => onPlan(null),
          icon: const Icon(Icons.place_outlined, size: 20),
          label: const Text('Choose a place'),
        ),
      ],
    );
  }
}
