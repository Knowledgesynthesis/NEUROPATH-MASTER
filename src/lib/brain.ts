// Schematic brain: one hemisphere is written down, the other is its mirror. All shapes are original, in a 360 by 270 frame (midline x = 180).
export type BrainView = 'coronal' | 'midline' | 'side';
export type P = [number, number];
/** The cortical ribbon of the right half of the picture (x from the midline), cut into regions. Deep points are sulci. */
export const RIBBON: { id: string; p: P[] }[] = [
  { id: 'cingulate', p: [[3, 91], [5, 76], [17, 71], [6, 62]] },
  { id: 'frontal', p: [[6, 62], [4, 46], [8, 30], [20, 20], [33, 18], [40, 42], [47, 17], [62, 20], [75, 28], [70, 51], [88, 36], [100, 48], [109, 61], [89, 68], [115, 73], [121, 88], [122, 101]] },
  { id: 'parietal', p: [[122, 101], [99, 99], [121, 110], [117, 121], [104, 124], [89, 119]] },
  { id: 'insula', p: [[89, 119], [82, 113], [79, 125], [80, 138], [87, 146]] },
  { id: 'temporal', p: [[87, 146], [101, 137], [115, 138], [123, 148], [120, 161], [98, 163], [118, 173], [112, 188], [93, 183], [104, 200], [91, 211], [81, 195], [74, 215], [61, 215]] },
  { id: 'entorhinal', p: [[61, 215], [59, 200], [47, 211], [35, 204], [31, 193]] },
];
export const INNER: P[] = [[31, 193], [38, 184], [46, 176], [38, 166], [28, 160], [18, 156], [6, 154], [2, 150], [2, 100]];
const m = (s: number, x: number, y: number) => `${180 + s * x} ${y}`;
/** deep structures, side s = 1 (picture right) or -1 */
export const DEEP: { id: string; d: (s: number, a: number) => string; tone: 'gray' | 'csf' | 'dark' | 'white' }[] = [
  { id: 'callosum', tone: 'white', d: (s) => `M${m(s, 0, 91)}C${m(s, 14, 90)} ${m(s, 26, 91)} ${m(s, 40, 84)}L${m(s, 43, 90)}C${m(s, 30, 98)} ${m(s, 14, 98)} ${m(s, 0, 99)}Z` },
  { id: 'ventricle', tone: 'csf', d: (s, a) => `M${m(s, 2, 100)}C${m(s, 12 + 6 * a, 97 - 3 * a)} ${m(s, 24 + 10 * a, 97 - 4 * a)} ${m(s, 32 + 12 * a, 94 - 5 * a)}C${m(s, 34 + 14 * a, 102 + 5 * a)} ${m(s, 26 + 10 * a, 108 + 8 * a)} ${m(s, 14 + 5 * a, 109 + 6 * a)}L${m(s, 2, 111 + 3 * a)}Z` },
  { id: 'caudate', tone: 'gray', d: (s, a) => `M${m(s, 33 + 11 * a, 95)}C${m(s, 43, 94)} ${m(s, 48, 102)} ${m(s, 44, 112)}C${m(s, 40, 119)} ${m(s, 32 + 6 * a, 117)} ${m(s, 28 + 10 * a, 110 + 4 * a)}C${m(s, 32 + 11 * a, 106)} ${m(s, 34 + 11 * a, 102)} ${m(s, 33 + 11 * a, 95)}Z` },
  { id: 'thalamus', tone: 'gray', d: (s) => `M${m(s, 5, 113)}C${m(s, 16, 109)} ${m(s, 28, 113)} ${m(s, 33, 122)}C${m(s, 37, 133)} ${m(s, 30, 144)} ${m(s, 18, 145)}C${m(s, 10, 146)} ${m(s, 5, 142)} ${m(s, 4, 134)}Z` },
  { id: 'putamen', tone: 'gray', d: (s) => `M${m(s, 64, 105)}C${m(s, 73, 108)} ${m(s, 75, 124)} ${m(s, 73, 138)}C${m(s, 71, 150)} ${m(s, 63, 152)} ${m(s, 60, 146)}C${m(s, 64, 132)} ${m(s, 62, 116)} ${m(s, 58, 107)}Z` },
  { id: 'pallidum', tone: 'dark', d: (s) => `M${m(s, 56, 110)}C${m(s, 61, 120)} ${m(s, 62, 134)} ${m(s, 58, 146)}C${m(s, 50, 146)} ${m(s, 43, 140)} ${m(s, 41, 135)}C${m(s, 48, 128)} ${m(s, 53, 120)} ${m(s, 56, 110)}Z` },
  { id: 'subthalamic', tone: 'dark', d: (s) => `M${m(s, 19, 149)}C${m(s, 25, 146)} ${m(s, 33, 146)} ${m(s, 37, 149)}C${m(s, 33, 154)} ${m(s, 24, 155)} ${m(s, 19, 149)}Z` },
  { id: 'hypothalamus', tone: 'gray', d: (s) => `M${m(s, 4, 146)}C${m(s, 9, 147)} ${m(s, 14, 149)} ${m(s, 15, 153)}C${m(s, 14, 160)} ${m(s, 8, 163)} ${m(s, 4, 161)}Z` },
  { id: 'amygdala', tone: 'gray', d: (s) => `M${m(s, 48, 166)}C${m(s, 57, 160)} ${m(s, 68, 163)} ${m(s, 70, 171)}C${m(s, 68, 179)} ${m(s, 56, 180)} ${m(s, 50, 175)}Z` },
  { id: 'hippocampus', tone: 'gray', d: (s) => `M${m(s, 34, 190)}C${m(s, 42, 181)} ${m(s, 60, 180)} ${m(s, 68, 187)}C${m(s, 74, 194)} ${m(s, 68, 203)} ${m(s, 58, 201)}C${m(s, 50, 199)} ${m(s, 50, 191)} ${m(s, 58, 190)}C${m(s, 62, 190)} ${m(s, 63, 194)} ${m(s, 59, 195)}C${m(s, 62, 198)} ${m(s, 67, 195)} ${m(s, 64, 190)}C${m(s, 58, 185)} ${m(s, 46, 187)} ${m(s, 40, 194)}Z` },
  { id: 'nigra', tone: 'dark', d: (s) => `M${m(s, 8, 166)}C${m(s, 14, 164)} ${m(s, 22, 167)} ${m(s, 27, 173)}C${m(s, 24, 176)} ${m(s, 13, 172)} ${m(s, 8, 170)}Z` },
];
/** midbrain piece that hangs below the coronal slice */
export const STEM = 'M148 162C152 176 158 184 168 190C174 193 186 193 192 190C202 184 208 176 212 162C200 158 190 160 180 162C170 160 160 158 148 162Z';

export interface Shape { id: string; d: string; tone: 'gray' | 'csf' | 'dark' | 'white' | 'bone' }
/** the brain split down the middle, face to the left */
export const MIDLINE: Shape[] = [
  { id: 'frontal', tone: 'gray', d: 'M52 150C40 132 40 100 58 74C78 46 112 30 150 26L158 62C124 64 98 84 92 112C90 126 96 138 104 144C92 156 66 162 52 150Z' },
  { id: 'parietal', tone: 'gray', d: 'M150 26C196 20 244 30 274 56L244 92C224 74 190 62 158 62Z' },
  { id: 'occipital', tone: 'gray', d: 'M274 56C306 82 322 114 314 142C306 154 282 156 262 150C268 128 260 106 244 92Z' },
  { id: 'cingulate', tone: 'gray', d: 'M104 144C96 138 90 126 92 112C98 84 124 64 158 62C190 62 224 74 244 92C256 104 262 118 262 132L248 130C246 112 230 96 208 87C180 76 142 78 122 94C108 106 108 124 116 134Z' },
  { id: 'callosum', tone: 'white', d: 'M116 134C106 120 110 104 124 94C146 78 184 78 210 88C230 96 244 110 246 126C242 132 234 130 230 124C224 110 206 100 184 97C158 93 136 98 126 110C122 116 124 124 128 132C126 138 120 138 116 134Z' },
  { id: 'ventricle', tone: 'csf', d: 'M130 128C126 118 132 108 148 103C172 98 204 104 222 118C208 116 196 116 184 118C164 112 142 114 130 128Z' },
  { id: 'thalamus', tone: 'gray', d: 'M150 124C164 114 192 116 206 128C208 140 196 148 180 148C164 148 152 140 150 124Z' },
  { id: 'hypothalamus', tone: 'gray', d: 'M138 136C146 130 154 134 160 144C166 150 166 158 158 162C148 164 140 158 138 150Z' },
  { id: 'chiasm', tone: 'white', d: 'M122 156L142 154L144 160L124 162Z' },
  { id: 'pituitary', tone: 'dark', d: 'M140 172C146 168 156 168 160 173C164 182 158 190 149 190C141 189 137 180 140 172ZM148 162L153 162L152 170L148 170Z' },
  { id: 'pineal', tone: 'dark', d: 'M210 128C216 124 224 126 226 131C224 137 214 138 209 134Z' },
  { id: 'midbrain', tone: 'white', d: 'M172 150C184 148 200 146 210 138C216 146 216 158 212 166L180 174C174 168 170 158 172 150Z' },
  { id: 'nigra', tone: 'dark', d: 'M178 158C186 156 192 158 196 164L184 168C180 166 178 162 178 158Z' },
  { id: 'pons', tone: 'white', d: 'M180 174L212 166C218 178 220 194 216 206L192 212C176 208 168 188 180 174Z' },
  { id: 'ceruleus', tone: 'dark', d: 'M210 172C214 172 215 180 213 184C209 184 208 176 210 172Z' },
  { id: 'medulla', tone: 'white', d: 'M192 212L216 206C220 218 220 232 216 242L198 244C194 234 190 222 192 212Z' },
  { id: 'vagus', tone: 'dark', d: 'M213 214C217 216 217 226 214 230C211 228 210 218 213 214Z' },
  { id: 'cord', tone: 'white', d: 'M198 244L216 242C217 252 217 260 216 268L200 268C199 260 199 252 198 244Z' },
  { id: 'fourth', tone: 'csf', d: 'M212 166C218 176 230 184 240 190C232 196 224 204 219 214C221 200 220 182 212 166Z' },
  { id: 'cerebellum', tone: 'gray', d: 'M216 158C236 152 268 154 286 168C296 182 290 206 272 218C256 228 232 226 222 216C226 204 234 196 242 190C230 184 220 174 216 158Z' },
];
export const SIDE: Shape[] = [
  { id: 'frontal', tone: 'gray', d: 'M44 150C32 124 40 88 66 62C92 38 126 26 160 26C168 48 160 74 156 92C154 108 148 122 138 132C118 140 96 146 84 158C68 164 52 162 44 150Z' },
  { id: 'parietal', tone: 'gray', d: 'M160 26C202 24 242 36 268 60L246 104C222 110 190 122 164 128C154 130 146 132 138 132C148 122 154 108 156 92C160 74 168 48 160 26Z' },
  { id: 'occipital', tone: 'gray', d: 'M268 60C300 84 316 118 306 150C296 162 276 162 258 158C250 140 246 122 246 104Z' },
  { id: 'temporal', tone: 'gray', d: 'M84 158C96 146 118 140 138 133C154 131 200 118 246 104C246 122 250 140 258 158C232 168 200 184 162 192C128 198 96 196 86 182C80 174 80 166 84 158Z' },
  { id: 'cerebellum', tone: 'gray', d: 'M214 184C236 170 268 162 288 170C300 184 294 206 274 216C252 224 226 218 214 206Z' },
  { id: 'pons', tone: 'white', d: 'M178 190C190 186 206 184 214 188L214 212C204 218 190 218 182 212C176 204 174 196 178 190Z' },
  { id: 'medulla', tone: 'white', d: 'M184 214C192 218 204 218 212 213L210 244L192 246C188 236 184 226 184 214Z' },
];
export const NAMES: Record<string, string> = { frontal: 'Frontal cortex', parietal: 'Parietal cortex', temporal: 'Temporal cortex', occipital: 'Occipital cortex', cingulate: 'Cingulate gyrus', insula: 'Insula', entorhinal: 'Entorhinal cortex', hippocampus: 'Hippocampus', amygdala: 'Amygdala', white: 'White matter', callosum: 'Corpus callosum', ventricle: 'Lateral ventricle', caudate: 'Caudate nucleus', putamen: 'Putamen', pallidum: 'Globus pallidus', thalamus: 'Thalamus', subthalamic: 'Subthalamic nucleus', hypothalamus: 'Hypothalamus', nigra: 'Substantia nigra', midbrain: 'Midbrain', pons: 'Pons', ceruleus: 'Locus ceruleus', medulla: 'Medulla', vagus: 'Dorsal motor nucleus of the vagus', cord: 'Spinal cord', cerebellum: 'Cerebellum', fourth: 'Fourth ventricle', pineal: 'Pineal gland', pituitary: 'Pituitary gland', chiasm: 'Optic chiasm' };
/** regions each view can show */
export const IN_VIEW: Record<BrainView, string[]> = { coronal: [...RIBBON.map((r) => r.id), 'white', ...DEEP.map((d) => d.id), 'midbrain'], midline: MIDLINE.map((s) => s.id), side: SIDE.map((s) => s.id) };
