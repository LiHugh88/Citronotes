import os

# 设置目录路径
directory = r'E:\projects\my_finance\pages\index'

# 遍历目录中的所有文件
for filename in os.listdir(directory):
    # 检查文件是否以 _active.png 结尾
    # if filename.endswith('_active.png'):
    # 构造旧文件的完整路径
    old_path = os.path.join(directory, filename)

    # 构造新文件名(移除'_active'部分)
    new_filename = filename.replace('detail', 'index')
    # 构造新文件的完整路径
    new_path = os.path.join(directory, new_filename)
    # 重命名文件
    os.rename(old_path, new_path)
    # print(f'Renamed: {old_path} to {new_path}')