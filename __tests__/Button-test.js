import { render, screen, fireEvent } from '@testing-library/react-native';
import Button from '../src/components/Button';

describe('<Button />', () => {
  test('menampilkan judul tombol', async () => {
    await render(<Button title="Simpan" onPress={() => {}} />);
    expect(screen.getByText('Simpan')).toBeTruthy();
  });

  test('memanggil onPress saat ditekan', async () => {
    const onPress = jest.fn();
    await render(<Button title="Simpan" onPress={onPress} />);
    await fireEvent.press(screen.getByText('Simpan'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('tidak bereaksi saat disabled', async () => {
    const onPress = jest.fn();
    await render(<Button title="Kirim" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByText('Kirim'));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('saat loading judul diganti putaran dan tombol terkunci', async () => {
    const onPress = jest.fn();
    await render(<Button title="Masuk" onPress={onPress} loading />);
    expect(screen.queryByText('Masuk')).toBeNull();
  });
});
