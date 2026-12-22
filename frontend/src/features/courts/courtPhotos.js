import football from '../../assets/courts/football.jpg';
import badminton from '../../assets/courts/badminton.jpg';
import pickleball from '../../assets/courts/pickleball.jpg';
import tennis from '../../assets/courts/tennis.jpg';
import basketball from '../../assets/courts/basketball.jpg';

const originalPhotos = new Map([
  ['court-1', football],
  ['court-2', badminton],
  ['court-3', pickleball],
  ['court-4', tennis],
  ['court-5', basketball]
]);

const districtPhotos = import.meta.glob('../../assets/courts/by-court/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default'
});

export function getCourtPhoto(courtId) {
  return districtPhotos[`../../assets/courts/by-court/${courtId}.jpg`] ?? originalPhotos.get(courtId);
}
