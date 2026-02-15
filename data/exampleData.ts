import { TranslatedPanel } from '../types';

export const examplePanel: TranslatedPanel = {
  id: 999,
  originalUrl: 'https://imgsrv4.com/mg1/fastcdn/cdn_mangaraw/re-monster/chapter-102/2.jpg',
  error: undefined,
  base64Url: undefined,
  isTranslating: false,
  // The dimensions of the image when it was analyzed.
  // All bounding_box coordinates are relative to this size.
  // The UI will enforce rendering at this size to ensure coordinates match perfectly.
  canonicalWidth: 730,
  canonicalHeight: 1400,
  translationResult: {
    translation_result: [
      {
        reading_order: 1,
        location: '상단 오른쪽',
        speaker: '뿔 달린 캐릭터 (독백)',
        original_text: 'イロフちゃんか 出陣前に布教活動とは',
        korean_translation: '이로푸 쨩이군. 출정 전에 선교 활동을 하는 모양이야.',
        bounding_box: { x: 535, y: 298, width: 195, height: 115 },
      },
      {
        reading_order: 2,
        location: '상단 왼쪽 중앙',
        speaker: '뿔 달린 캐릭터 (독백)',
        original_text: '…おっと',
        korean_translation: '...어이쿠',
        bounding_box: { x: 155, y: 375, width: 70, height: 45 },
      },
      {
        reading_order: 3,
        location: '상단 왼쪽 아래',
        speaker: '뿔 달린 캐릭터 (독백)',
        original_text: '新しい名前で呼んでやるべきか',
        korean_translation: '새로운 이름으로 불러줘야겠군.',
        bounding_box: { x: 95, y: 455, width: 230, height: 95 },
      },
      {
        reading_order: 4,
        location: '하단 오른쪽',
        speaker: '나레이션/시스템',
        original_text: '[フィメロト=ヴァリアント]から イロフちゃんは[アデルハイト=新種] になった',
        korean_translation: '[피메로토-변이종]에서, 이로푸 쨩은 [아델하이트 - 신종(新種)]이 되었습니다.',
        bounding_box: { x: 505, y: 985, width: 235, height: 140 },
      },
      {
        reading_order: 5,
        location: '하단 왼쪽',
        speaker: '뿔 달린 캐릭터 (독백)',
        original_text: '[分解の神の神聖な祝福]で能力が強化されたのだろう …今や彼女は布教の名の下に 他者の心までを腐らせる力を持っている',
        korean_translation: '그녀의 [분해의 신의 신성한 축복]으로 능력이 강화된 것 같군. ...이제 그녀는 선교 활동이라는 이름으로 타인의 마음까지 타락시킬 힘을 가지게 되었어.',
        bounding_box: { x: 70, y: 985, width: 280, height: 295 },
      },
    ],
  },
};
